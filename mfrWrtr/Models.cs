using System;
using System.Collections.Generic;

namespace MFWriter.Desktop.Models
{
    /// <summary>
    /// Represents a write operation configuration
    /// </summary>
    public class OperationModel
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string Name { get; set; }
        public string Description { get; set; }
        public byte[] Data { get; set; }
        public string DataFormat { get; set; } = "binary"; // binary, text, json, csv
        public string DataEncoding { get; set; } = "utf-8";
        
        public List<string> TargetSectorIds { get; set; } = new();
        
        public bool EnableEncryption { get; set; } = true;
        public string EncryptionAlgorithm { get; set; } = "AES-256";
        
        public string Priority { get; set; } = "Normal"; // Low, Normal, High
        public int TimeoutMs { get; set; } = 30000;
        public int MaxRetries { get; set; } = 3;
        public int BatchSizeMb { get; set; } = 1024;
        
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime? ExecutedAt { get; set; }
        public DateTime? LastModifiedAt { get; set; }
        
        public string Status { get; set; } = "Pending"; // Pending, Running, Completed, Failed

        public override string ToString() => Name ?? Id;
    }

    /// <summary>
    /// Represents a storage sector configuration
    /// </summary>
    public class SectorModel
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string Name { get; set; }
        public string Type { get; set; } // Disk, Network, Database, Memory
        public string Location { get; set; }
        
        public long CapacityBytes { get; set; }
        public long UsedBytes { get; set; }
        
        public bool IsHealthy { get; set; } = true;
        public DateTime LastHealthCheck { get; set; } = DateTime.Now;
        public double ErrorRate { get; set; } = 0.0;
        
        public bool IsPrimary { get; set; } = false;
        public bool IsBackup { get; set; } = false;
        public bool IsArchive { get; set; } = false;
        
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime? LastModifiedAt { get; set; }

        public long AvailableBytes => CapacityBytes - UsedBytes;
        
        public double UsagePercentage => (UsedBytes / (double)CapacityBytes) * 100;

        public override string ToString() => $"{Name} ({Type})";
    }

    /// <summary>
    /// Represents application configuration
    /// </summary>
    public class ConfigurationModel
    {
        public string ApplicationName { get; set; } = "MFWriter";
        public string Version { get; set; } = "1.0.0";
        
        public bool DarkThemeEnabled { get; set; } = false;
        public int MonitoringIntervalMs { get; set; } = 5000; // 5 seconds
        public int HistoryRetentionDays { get; set; } = 90;
        
        public string LogPath { get; set; } = "logs\\";
        public string ConfigPath { get; set; } = "config\\";
        public string DataPath { get; set; } = "data\\";
        
        public bool EnableAuditLogging { get; set; } = true;
        public bool EnableNotifications { get; set; } = true;
        public bool AutoSaveEnabled { get; set; } = true;
        public int AutoSaveIntervalSeconds { get; set; } = 60;
        
        public bool EnableEncryptionByDefault { get; set; } = true;
        public string DefaultEncryptionAlgorithm { get; set; } = "AES-256";
        
        public List<SectorModel> ConfiguredSectors { get; set; } = new();
        
        public DateTime LastModifiedAt { get; set; } = DateTime.Now;

        public override string ToString() => $"{ApplicationName} v{Version}";
    }

    /// <summary>
    /// Represents a write operation history entry
    /// </summary>
    public class HistoryModel
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string OperationId { get; set; }
        public string OperationName { get; set; }
        
        public DateTime StartTime { get; set; }
        public DateTime? EndTime { get; set; }
        
        public string Status { get; set; } = "Pending"; // Pending, Running, Completed, Failed, Partial
        public string ErrorMessage { get; set; }
        
        public long BytesWritten { get; set; }
        public double DurationSeconds => (EndTime?.Subtract(StartTime).TotalSeconds) ?? 0;
        public double ThroughputMbps => DurationSeconds > 0 ? (BytesWritten / 1024 / 1024 / DurationSeconds) : 0;
        
        public string ChecksumSha256 { get; set; }
        public List<SectorWriteResult> SectorResults { get; set; } = new();
        
        public string UserId { get; set; }
        public string UserName { get; set; }

        public override string ToString() => $"{OperationName} - {Status} ({StartTime:g})";
    }

    /// <summary>
    /// Result of writing to a specific sector
    /// </summary>
    public class SectorWriteResult
    {
        public string SectorId { get; set; }
        public string SectorName { get; set; }
        public bool Success { get; set; }
        public string ErrorMessage { get; set; }
        public long BytesWritten { get; set; }
        public double DurationMs { get; set; }
        public double ThroughputMbps => DurationMs > 0 ? (BytesWritten / 1024 / 1024 / (DurationMs / 1000)) : 0;
        public string ChecksumSha256 { get; set; }
        public DateTime WrittenAt { get; set; } = DateTime.Now;

        public override string ToString() => $"{SectorName}: {(Success ? "✓ Success" : "✗ Failed")}";
    }

    /// <summary>
    /// Real-time operation monitoring data
    /// </summary>
    public class OperationMonitoringData
    {
        public string OperationId { get; set; }
        public DateTime StartTime { get; set; }
        public long TotalBytesExpected { get; set; }
        public long BytesWrittenSoFar { get; set; }
        
        public double ProgressPercentage => (BytesWrittenSoFar / (double)TotalBytesExpected) * 100;
        public double CurrentThroughputMbps { get; set; }
        public TimeSpan EstimatedTimeRemaining
        {
            get
            {
                if (CurrentThroughputMbps <= 0) return TimeSpan.Zero;
                var bytesRemaining = TotalBytesExpected - BytesWrittenSoFar;
                var secondsRemaining = (bytesRemaining / 1024 / 1024) / CurrentThroughputMbps;
                return TimeSpan.FromSeconds(secondsRemaining);
            }
        }
        
        public Dictionary<string, SectorMonitoringData> SectorMonitoring { get; set; } = new();
        
        public override string ToString() => $"Progress: {ProgressPercentage:F1}% at {CurrentThroughputMbps:F1} MB/s";
    }

    /// <summary>
    /// Real-time monitoring data for a specific sector
    /// </summary>
    public class SectorMonitoringData
    {
        public string SectorId { get; set; }
        public string SectorName { get; set; }
        public long BytesWritten { get; set; }
        public double ProgressPercentage { get; set; }
        public double CurrentThroughputMbps { get; set; }
        public string Status { get; set; } = "Pending"; // Pending, Running, Completed, Failed
        public string ErrorMessage { get; set; }
        
        public override string ToString() => $"{SectorName}: {ProgressPercentage:F1}% at {CurrentThroughputMbps:F1} MB/s";
    }
}
