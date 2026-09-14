namespace MFWriter.Desktop.Services;

using PCSC;

public sealed class MifareWriteResult
{
    public bool Success { get; init; }
    public string Message { get; init; } = string.Empty;
}

public interface IMifareWriterService
{
    bool IsConnected { get; }
    string ActiveMode { get; }
    IReadOnlyList<string> GetReaders();
    MifareWriteResult Connect(string? readerName = null);
    void Disconnect();

    int GetWritableBytes(int sector);
    MifareWriteResult WriteTextToSector(int sector, string text);
    string ReadTextFromSector(int sector);
}

/// <summary>
/// In-memory implementation that mirrors Mifare 1K write rules.
/// Replace this with a PC/SC implementation when hardware integration is added.
/// </summary>
public sealed class MockMifareWriterService : IMifareWriterService
{
    private readonly Dictionary<int, byte[]> _sectorData = new();

    public bool IsConnected => true;
    public string ActiveMode => "Mock Mode";

    public MockMifareWriterService()
    {
        for (int sector = 0; sector <= 15; sector++)
        {
            _sectorData[sector] = new byte[GetWritableBytes(sector)];
        }
    }

    public IReadOnlyList<string> GetReaders() => Array.Empty<string>();

    public MifareWriteResult Connect(string? readerName = null)
    {
        return new MifareWriteResult { Success = true, Message = "Mock mode connected." };
    }

    public void Disconnect()
    {
    }

    public int GetWritableBytes(int sector)
    {
        // Mifare 1K sector layout:
        // - Each sector has 4 blocks x 16 bytes.
        // - Last block is trailer (keys + access bits), never for user text.
        // - Sector 0 block 0 is manufacturer data (read-only), so text can use only blocks 1-2.
        if (sector == 0)
        {
            return 32;
        }

        return 48;
    }

    public MifareWriteResult WriteTextToSector(int sector, string text)
    {
        if (sector < 0 || sector > 15)
        {
            return new MifareWriteResult
            {
                Success = false,
                Message = "Sector must be between 0 and 15."
            };
        }

        text ??= string.Empty;
        byte[] bytes = System.Text.Encoding.UTF8.GetBytes(text);
        int capacity = GetWritableBytes(sector);

        if (bytes.Length > capacity)
        {
            return new MifareWriteResult
            {
                Success = false,
                Message = $"Text is too long for sector {sector}. Max {capacity} UTF-8 bytes."
            };
        }

        byte[] target = _sectorData[sector];
        Array.Clear(target, 0, target.Length);
        Array.Copy(bytes, target, bytes.Length);

        return new MifareWriteResult
        {
            Success = true,
            Message = $"Written {bytes.Length} bytes to sector {sector}."
        };
    }

    public string ReadTextFromSector(int sector)
    {
        if (sector < 0 || sector > 15)
        {
            return string.Empty;
        }

        byte[] bytes = _sectorData[sector];
        int endIndex = Array.FindLastIndex(bytes, b => b != 0);

        if (endIndex < 0)
        {
            return string.Empty;
        }

        return System.Text.Encoding.UTF8.GetString(bytes, 0, endIndex + 1);
    }
}

public sealed class PcscMifareWriterService : IMifareWriterService
{
    private readonly byte[] _defaultKeyA = Convert.FromHexString("FFFFFFFFFFFF");
    private readonly byte[] _defaultKeyB = Convert.FromHexString("FFFFFFFFFFFF");
    private readonly ISCardContext _context;
    private readonly Dictionary<int, byte[]> _writeBuffer = new();
    private SCardReader? _activeReader;

    public bool IsConnected { get; private set; }
    public string ActiveMode => IsConnected ? $"PC/SC - {ActiveReader}" : "PC/SC (disconnected)";
    public string ActiveReader { get; private set; } = string.Empty;

    public PcscMifareWriterService()
    {
        _context = ContextFactory.Instance.Establish(SCardScope.System);

        for (int sector = 0; sector <= 15; sector++)
        {
            _writeBuffer[sector] = new byte[GetWritableBytes(sector)];
        }
    }

    public IReadOnlyList<string> GetReaders()
    {
        string[] readers = _context.GetReaders() ?? Array.Empty<string>();
        return readers;
    }

    public MifareWriteResult Connect(string? readerName = null)
    {
        Disconnect();

        string? selected = readerName;
        if (string.IsNullOrWhiteSpace(selected))
        {
            selected = GetReaders().FirstOrDefault();
        }

        if (string.IsNullOrWhiteSpace(selected))
        {
            return new MifareWriteResult { Success = false, Message = "No smart card reader detected." };
        }

        using var reader = new SCardReader(_context);
        SCardError rc = reader.Connect(selected, SCardShareMode.Shared, SCardProtocol.Any);
        if (rc != SCardError.Success)
        {
            return new MifareWriteResult { Success = false, Message = $"Reader connect failed: {rc}" };
        }

        reader.Disconnect(SCardReaderDisposition.Leave);

        IsConnected = true;
        ActiveReader = selected;

        return new MifareWriteResult { Success = true, Message = $"Connected to {selected}." };
    }

    public void Disconnect()
    {
        ReleaseCardReader();
        IsConnected = false;
        ActiveReader = string.Empty;
    }

    private SCardReader AcquireCardReader()
    {
        if (_activeReader is not null)
        {
            return _activeReader;
        }

        var reader = new SCardReader(_context);
        SCardError rc = reader.Connect(ActiveReader, SCardShareMode.Shared, SCardProtocol.Any);
        if (rc != SCardError.Success)
        {
            reader.Dispose();
            throw new InvalidOperationException($"Reader connect failed: {rc}");
        }

        _activeReader = reader;
        return _activeReader;
    }

    private void ReleaseCardReader()
    {
        if (_activeReader is not null)
        {
            _activeReader.Disconnect(SCardReaderDisposition.Leave);
            _activeReader.Dispose();
            _activeReader = null;
        }
    }

    public int GetWritableBytes(int sector)
    {
        return sector == 0 ? 32 : 48;
    }

    public MifareWriteResult WriteTextToSector(int sector, string text)
    {
        if (!IsConnected)
        {
            return new MifareWriteResult { Success = false, Message = "Not connected to reader." };
        }

        if (sector < 0 || sector > 15)
        {
            return new MifareWriteResult { Success = false, Message = "Sector must be between 0 and 15." };
        }

        text ??= string.Empty;
        byte[] bytes = System.Text.Encoding.UTF8.GetBytes(text);
        int capacity = GetWritableBytes(sector);

        if (bytes.Length > capacity)
        {
            return new MifareWriteResult
            {
                Success = false,
                Message = $"Text is too long for sector {sector}. Max {capacity} UTF-8 bytes."
            };
        }

        byte[] padded = new byte[capacity];
        Array.Copy(bytes, padded, bytes.Length);
        _writeBuffer[sector] = padded;

        int[] blockNumbers = GetWritableBlockNumbers(sector);

        try
        {
            AcquireCardReader();

            for (int i = 0; i < blockNumbers.Length; i++)
            {
                int block = blockNumbers[i];

                if (!AuthenticateBlock(block, useKeyB: false, out string authError))
                {
                    if (!AuthenticateBlock(block, useKeyB: true, out authError))
                    {
                        return new MifareWriteResult
                        {
                            Success = false,
                            Message = $"Authentication failed for block {block}: {authError}"
                        };
                    }
                }

                byte[] blockData = new byte[16];
                Array.Copy(padded, i * 16, blockData, 0, 16);

                if (!WriteBlock(block, blockData, out string writeError))
                {
                    return new MifareWriteResult { Success = false, Message = $"Write failed on block {block}: {writeError}" };
                }
            }
        }
        finally
        {
            ReleaseCardReader();
        }

        return new MifareWriteResult
        {
            Success = true,
            Message = $"Written {bytes.Length} bytes to sector {sector} on physical card."
        };
    }

    public string ReadTextFromSector(int sector)
    {
        if (!IsConnected || sector < 0 || sector > 15)
        {
            return string.Empty;
        }

        int[] blockNumbers = GetWritableBlockNumbers(sector);
        byte[] sectorBytes = new byte[GetWritableBytes(sector)];

        try
        {
            AcquireCardReader();

            for (int i = 0; i < blockNumbers.Length; i++)
            {
                int block = blockNumbers[i];

                if (!AuthenticateBlock(block, useKeyB: false, out _))
                {
                    if (!AuthenticateBlock(block, useKeyB: true, out _))
                    {
                        return string.Empty;
                    }
                }

                if (!ReadBlock(block, out byte[] blockData, out _))
                {
                    return string.Empty;
                }

                Array.Copy(blockData, 0, sectorBytes, i * 16, 16);
            }
        }
        finally
        {
            ReleaseCardReader();
        }

        int endIndex = Array.FindLastIndex(sectorBytes, b => b != 0);
        if (endIndex < 0)
        {
            return string.Empty;
        }

        return System.Text.Encoding.UTF8.GetString(sectorBytes, 0, endIndex + 1);
    }

    private int[] GetWritableBlockNumbers(int sector)
    {
        int baseBlock = sector * 4;

        if (sector == 0)
        {
            return new[] { baseBlock + 1, baseBlock + 2 };
        }

        return new[] { baseBlock, baseBlock + 1, baseBlock + 2 };
    }

    private bool AuthenticateBlock(int blockNumber, bool useKeyB, out string error)
    {
        byte[] key = useKeyB ? _defaultKeyB : _defaultKeyA;
        byte keyType = useKeyB ? (byte)0x61 : (byte)0x60;

        // Load key into reader volatile slot 0x00.
        byte[] loadKey = new byte[] { 0xFF, 0x82, 0x00, 0x00, 0x06, key[0], key[1], key[2], key[3], key[4], key[5] };
        if (!Transmit(loadKey, out _, out error))
        {
            return false;
        }

        // General authenticate command for Mifare Classic block.
        byte[] auth = new byte[] { 0xFF, 0x86, 0x00, 0x00, 0x05, 0x01, 0x00, (byte)blockNumber, keyType, 0x00 };
        return Transmit(auth, out _, out error);
    }

    private bool ReadBlock(int blockNumber, out byte[] data, out string error)
    {
        byte[] cmd = new byte[] { 0xFF, 0xB0, 0x00, (byte)blockNumber, 0x10 };
        if (!Transmit(cmd, out byte[] response, out error))
        {
            data = Array.Empty<byte>();
            return false;
        }

        data = response[..16];
        return true;
    }

    private bool WriteBlock(int blockNumber, byte[] data, out string error)
    {
        byte[] cmd = new byte[21];
        cmd[0] = 0xFF;
        cmd[1] = 0xD6;
        cmd[2] = 0x00;
        cmd[3] = (byte)blockNumber;
        cmd[4] = 0x10;
        Array.Copy(data, 0, cmd, 5, 16);

        return Transmit(cmd, out _, out error);
    }

    private bool Transmit(byte[] apdu, out byte[] responseData, out string error)
    {
        responseData = Array.Empty<byte>();
        error = string.Empty;

        if (!IsConnected)
        {
            error = "Reader is not connected.";
            return false;
        }

        try
        {
            SCardReader reader = AcquireCardReader();

            byte[] receiveBuffer = new byte[258];
            SCardError rc = reader.Transmit(apdu, ref receiveBuffer);

            if (rc != SCardError.Success)
            {
                error = $"Transmit error: {rc}";
                return false;
            }

            if (receiveBuffer.Length < 2)
            {
                error = "Invalid response from card.";
                return false;
            }

            byte sw1 = receiveBuffer[receiveBuffer.Length - 2];
            byte sw2 = receiveBuffer[receiveBuffer.Length - 1];

            bool success = sw1 == 0x90 && sw2 == 0x00;
            if (!success)
            {
                error = $"APDU failed with status {sw1:X2}{sw2:X2}.";
                return false;
            }

            responseData = receiveBuffer.Length > 2
                ? receiveBuffer[..^2]
                : Array.Empty<byte>();
            return true;
        }
        catch (Exception ex)
        {
            error = ex.Message;
            return false;
        }
    }
}
