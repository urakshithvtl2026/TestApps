using System.Text;
using System.Windows;
using System.Windows.Controls;
using MFWriter.Desktop.Services;

namespace MFWriter.Desktop;

/// <summary>
/// Interaction logic for MainWindow.xaml
/// </summary>
public partial class MainWindow : Window
{
    private readonly IMifareWriterService _mockWriter = new MockMifareWriterService();
    private readonly IMifareWriterService _pcscWriter = new PcscMifareWriterService();
    private IMifareWriterService _mifareWriter;
    private int _selectedSector;

    public MainWindow()
    {
        InitializeComponent();
        _mifareWriter = _mockWriter;
        LoadSectors();
        RefreshReaders();
        SectorList.SelectedIndex = 0;
        TextDataBox.TextChanged += TextDataBox_TextChanged;
        RefreshSectorBlockMap();
        RefreshByteCounters();
    }

    private void LoadSectors()
    {
        for (int sector = 0; sector <= 15; sector++)
        {
            SectorList.Items.Add($"Sector {sector}");
        }
    }

    private void SectorList_SelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        if (SectorList.SelectedIndex < 0)
        {
            return;
        }

        _selectedSector = SectorList.SelectedIndex;
        SectorHeader.Text = $"Sector {_selectedSector}";
        CurrentSectorText.Text = _selectedSector.ToString();
        RefreshSectorBlockMap();
        RefreshByteCounters();
    }

    private void RefreshSectorBlockMap()
    {
        if (_selectedSector == 0)
        {
            Block0TypeText.Text = "Reserved";
            Block0NoteText.Text = "Manufacturer block (read-only).";

            Block1TypeText.Text = "User data";
            Block1NoteText.Text = "Writable/readable text data (16 bytes).";

            Block2TypeText.Text = "User data";
            Block2NoteText.Text = "Writable/readable text data (16 bytes).";

            Block3TypeText.Text = "Security trailer";
            Block3NoteText.Text = "Key A, access bits, GP byte, Key B.";
            return;
        }

        Block0TypeText.Text = "User data";
        Block0NoteText.Text = "Writable/readable text data (16 bytes).";

        Block1TypeText.Text = "User data";
        Block1NoteText.Text = "Writable/readable text data (16 bytes).";

        Block2TypeText.Text = "User data";
        Block2NoteText.Text = "Writable/readable text data (16 bytes).";

        Block3TypeText.Text = "Security trailer";
        Block3NoteText.Text = "Key A, access bits, GP byte, Key B.";
    }

    private void TextDataBox_TextChanged(object sender, TextChangedEventArgs e)
    {
        RefreshByteCounters();
    }

    private void RefreshByteCounters()
    {
        int writableBytes = _mifareWriter.GetWritableBytes(_selectedSector);
        int inputBytes = Encoding.UTF8.GetByteCount(TextDataBox.Text ?? string.Empty);

        WritableBytesText.Text = writableBytes.ToString();
        InputBytesText.Text = inputBytes.ToString();
        int writableBlocks = writableBytes / 16;

        if (inputBytes > writableBytes)
        {
            StatusText.Text = $"Input exceeds sector capacity. Max {writableBytes} bytes ({writableBlocks} writable blocks) for sector {_selectedSector}.";
            WriteButton.IsEnabled = false;
        }
        else
        {
            StatusText.Text = $"Ready. Sector {_selectedSector} has {writableBlocks} writable data blocks ({writableBytes} bytes).";
            WriteButton.IsEnabled = true;
        }
    }

    private void WriteButton_Click(object sender, RoutedEventArgs e)
    {
        string text = TextDataBox.Text ?? string.Empty;
        MifareWriteResult result = _mifareWriter.WriteTextToSector(_selectedSector, text);
        StatusText.Text = result.Message;

        if (!result.Success)
        {
            MessageBox.Show(result.Message, "Write failed", MessageBoxButton.OK, MessageBoxImage.Warning);
            return;
        }

        MessageBox.Show(result.Message, "Write successful", MessageBoxButton.OK, MessageBoxImage.Information);
    }

    private void ReadButton_Click(object sender, RoutedEventArgs e)
    {
        string text = _mifareWriter.ReadTextFromSector(_selectedSector);
        if (_mifareWriter != _mockWriter && string.IsNullOrEmpty(text))
        {
            StatusText.Text = "Read returned empty text. Ensure card is present and sector keys are valid.";
            TextDataBox.Text = string.Empty;
            return;
        }
        TextDataBox.Text = text;
        StatusText.Text = $"Read sector {_selectedSector}.";
    }

    private void ClearButton_Click(object sender, RoutedEventArgs e)
    {
        TextDataBox.Clear();
        StatusText.Text = "Input cleared.";
    }

    private void RefreshReaders()
    {
        ReaderList.Items.Clear();

        IReadOnlyList<string> readers = _pcscWriter.GetReaders();
        foreach (string reader in readers)
        {
            ReaderList.Items.Add(reader);
        }

        if (ReaderList.Items.Count > 0)
        {
            ReaderList.SelectedIndex = 0;
            ReaderStatusText.Text = "Reader(s) detected";
        }
        else
        {
            ReaderStatusText.Text = "No reader detected (Mock Mode)";
            _mifareWriter = _mockWriter;
        }
    }

    private void RefreshReadersButton_Click(object sender, RoutedEventArgs e)
    {
        RefreshReaders();
        RefreshByteCounters();
    }

    private void ConnectReaderButton_Click(object sender, RoutedEventArgs e)
    {
        string? readerName = ReaderList.SelectedItem?.ToString();
        MifareWriteResult result = _pcscWriter.Connect(readerName);

        if (!result.Success)
        {
            _mifareWriter = _mockWriter;
            ReaderStatusText.Text = "Mock Mode";
            StatusText.Text = result.Message;
            MessageBox.Show(result.Message, "Reader connection failed", MessageBoxButton.OK, MessageBoxImage.Warning);
            return;
        }

        _mifareWriter = _pcscWriter;
        ReaderStatusText.Text = _pcscWriter.ActiveMode;
        StatusText.Text = result.Message;
        RefreshByteCounters();
    }
}