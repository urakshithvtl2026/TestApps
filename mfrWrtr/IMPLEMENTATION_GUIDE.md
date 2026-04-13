# MFWriter WPF Application - Implementation Guide (Mifare 1K Text Writer)

## Goal
Build a .NET 10 WPF desktop application with a UI similar to the provided reference and support writing UTF-8 text data to Mifare Classic 1K sectors.

## Quick Start

### Prerequisites
- .NET 10 SDK
- Visual Studio 2022 (17.14+) or VS Code
- Windows 10/11

### Step 1: Create project

```bash
cd c:\AI\mfrWrtr

# Important: template uses net10.0 as argument and generates net10.0-windows in csproj.
dotnet new wpf -n MFWriter.Desktop -f net10.0
cd MFWriter.Desktop
```

### Step 2: Build and run

```bash
dotnet restore
dotnet build
dotnet run
```

---

## Implemented UI scope (matching reference)

Current WPF UI is structured to match the reference screen:

1. Top menu: File, Edit, Help
2. Card title area: Mifare Classic (1K)
3. Card settings area:
   - Card serial byte order
   - Enable MAD checkbox
4. Left panel: Sector list (Sector 0 to Sector 15)
5. Right panel sections:
   - Sector details
   - Sector security settings (Key A, Key B, access bits)
   - Sector data (text input)
   - Read / Clear / Write actions
   - Status bar

---

## Mifare 1K sector write rules used

Mifare Classic 1K basics:

1. 16 sectors total: sector 0 to sector 15
2. Each sector has 4 blocks, each block is 16 bytes
3. Trailer block (block 3) stores keys and access bits, not user text
4. Sector 0 block 0 is manufacturer block (read-only)

Writable text capacity used by app:

1. Sector 0: 32 bytes (blocks 1 and 2)
2. Sector 1-15: 48 bytes (blocks 0, 1, and 2)

Text encoding:

1. UTF-8
2. Input byte counter is live
3. Write button is disabled when input exceeds selected sector capacity

---

## Current project files (WPF)

1. Main UI markup: `MainWindow.xaml`
2. UI logic: `MainWindow.xaml.cs`
3. Sector write service (mock): `Services/MifareWriterService.cs`

Service note:

1. `MockMifareWriterService` stores sector data in memory for development/testing.
2. Replace with hardware-backed PC/SC writer service for real card operations.

---

## Write flow

```mermaid
flowchart TD
    A[Select Sector 0-15] --> B[Enter UTF-8 text]
    B --> C[Calculate input bytes]
    C --> D{Bytes <= sector capacity?}
    D -->|No| E[Disable Write and show validation]
    D -->|Yes| F[Write button enabled]
    F --> G[Write text to selected sector]
    G --> H[Show success/fail status]
    H --> I[Read back to verify]
```

---

## Hardware integration plan (next)

To write to physical Mifare 1K card, replace mock service with a PC/SC implementation.

1. Add smart card package (example):
   - `dotnet add package PCSC`
2. Implement `IMifareWriterService` with reader APDU commands:
   - Reader connect and card detect
   - Authenticate block with Key A or Key B
   - Write block command
   - Read block command
3. Map sector to writable data blocks:
   - Sector 0 -> blocks 1, 2
   - Sector n (1-15) -> blocks n*4, n*4+1, n*4+2
4. Skip trailer blocks and manufacturer block
5. Add retry and card-present checks

---

## Validation checklist

1. Sector list contains 16 entries
2. Selecting a sector updates header and writable bytes
3. Input byte counter updates while typing
4. Oversized payload disables Write
5. Write and Read buttons operate for selected sector
6. Status area shows action results

---

## Known constraints

1. Current service is mock only (no reader I/O)
2. Keys and access bits fields are currently UI placeholders
3. Real card write requires reader-specific APDU and key management

---

## Next steps

1. Add `PcscMifareWriterService` implementing `IMifareWriterService`
2. Add reader selection combo box (ACS, Omnikey, etc.)
3. Add connect/disconnect and card UID display
4. Add sector access error reporting (auth failed, write denied)
5. Add export/import for sector text templates

