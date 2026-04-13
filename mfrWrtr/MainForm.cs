using System;
using System.Windows.Forms;

namespace MFWriter.Desktop
{
    /// <summary>
    /// Main application window for MFWriter Desktop
    /// Manages the 4-panel layout: Toolbar, Workspace, Properties, and StatusBar
    /// </summary>
    public partial class MainForm : Form
    {
        private readonly ThemeManager _themeManager;
        private readonly ShortcutManager _shortcutManager;

        // UI Panels
        private Panel _toolbarPanel;
        private Panel _workspacePanel;
        private Panel _propertiesPanel;
        private StatusStrip _statusBar;

        // Toolbar Controls
        private ToolStripButton _btnNew;
        private ToolStripButton _btnOpen;
        private ToolStripButton _btnSave;
        private ToolStripButton _btnExecute;
        private ToolStripButton _btnHistory;
        private ToolStripButton _btnSettings;

        public MainForm(ThemeManager themeManager, ShortcutManager shortcutManager)
        {
            _themeManager = themeManager;
            _shortcutManager = shortcutManager;

            InitializeComponent();
            InitializeUI();
            ApplyTheme();
            RegisterShortcuts();
        }

        private void InitializeComponent()
        {
            this.SuspendLayout();

            // Form properties
            this.AutoScaleDimensions = new System.Drawing.SizeF(6F, 13F);
            this.AutoScaleMode = AutoScaleMode.Font;
            this.ClientSize = new System.Drawing.Size(1920, 1080);
            this.DoubleBuffered = true;
            this.MinimumSize = new System.Drawing.Size(1366, 768);
            this.Name = "MainForm";
            this.StartPosition = FormStartPosition.CenterScreen;
            this.Text = "MFWriter v1.0 - Multi Sector Data Writer";
            this.Icon = null; // TODO: Load application icon
            this.Font = new System.Drawing.Font("Segoe UI", 9F);

            // Setup main layout
            this.ResumeLayout(false);
        }

        private void InitializeUI()
        {
            // Create main layout container
            var mainContainer = new SplitContainer
            {
                Dock = DockStyle.Fill,
                Orientation = Orientation.Horizontal,
                BackColor = ColorScheme.GetColor("Background")
            };

            // Create top container (Toolbar + Workspace + Properties)
            var topContainer = new SplitContainer
            {
                Dock = DockStyle.Fill,
                Orientation = Orientation.Vertical,
                SplitterDistance = 150
            };

            // Create bottom container (Status Bar placeholder)
            _statusBar = new StatusStrip();
            var statusLabel = new ToolStripStatusLabel
            {
                Text = "Ready | Memory: 256 MB | CPU: 12%",
                Spring = true,
                AutoSize = false
            };
            _statusBar.Items.Add(statusLabel);
            var timeLabel = new ToolStripStatusLabel
            {
                Text = DateTime.Now.ToString("h:mm tt"),
                AutoSize = true
            };
            _statusBar.Items.Add(timeLabel);

            // Create toolbar panel (left)
            _toolbarPanel = new Panel
            {
                Dock = DockStyle.Fill,
                BackColor = ColorScheme.GetColor("Toolbar"),
                Width = 120
            };
            InitializeToolbar();

            // Create workspace panel (center)
            _workspacePanel = new Panel
            {
                Dock = DockStyle.Fill,
                BackColor = ColorScheme.GetColor("PanelBackground")
            };
            InitializeWorkspace();

            // Create properties panel (right)
            _propertiesPanel = new Panel
            {
                Dock = DockStyle.Fill,
                BackColor = ColorScheme.GetColor("PanelBackground"),
                Width = 300
            };
            InitializeProperties();

            // Assembly layout
            topContainer.Panel1.Controls.Add(_toolbarPanel);
            topContainer.Panel2.Controls.Add(_workspacePanel);

            var rightContainer = new SplitContainer
            {
                Dock = DockStyle.Fill,
                Orientation = Orientation.Vertical,
                SplitterDistance = topContainer.Width - 300
            };
            rightContainer.Panel1.Controls.Add(topContainer);
            rightContainer.Panel2.Controls.Add(_propertiesPanel);

            mainContainer.Panel1.Controls.Add(rightContainer);
            mainContainer.Panel2.Controls.Add(_statusBar);
            mainContainer.SplitterDistance = this.Height - 30;

            this.Controls.Add(mainContainer);
        }

        private void InitializeToolbar()
        {
            var flowLayout = new FlowLayoutPanel
            {
                Dock = DockStyle.Top,
                FlowDirection = FlowDirection.TopDown,
                WrapContents = false,
                AutoScroll = true,
                Padding = new Padding(5)
            };

            // Create toolbar buttons
            _btnNew = CreateToolbarButton("New", "📄", "Create new write operation (Ctrl+N)");
            _btnOpen = CreateToolbarButton("Open", "📁", "Open saved operation (Ctrl+O)");
            _btnSave = CreateToolbarButton("Save", "💾", "Save configuration (Ctrl+S)");
            _btnExecute = CreateToolbarButton("Execute", "▶️", "Run write operation (Ctrl+E)");
            _btnHistory = CreateToolbarButton("History", "📋", "View operation history (Ctrl+H)");
            _btnSettings = CreateToolbarButton("Settings", "⚙️", "Application settings");

            flowLayout.Controls.AddRange(new Control[]
            {
                _btnNew,
                _btnOpen,
                _btnSave,
                new ToolStripSeparator(),
                _btnExecute,
                _btnHistory,
                new ToolStripSeparator(),
                _btnSettings
            });

            _toolbarPanel.Controls.Add(flowLayout);
        }

        private ToolStripButton CreateToolbarButton(string text, string icon, string tooltip)
        {
            return new ToolStripButton
            {
                Text = $"{icon}\n{text}",
                ToolTipText = tooltip,
                AutoSize = true,
                DisplayStyle = ToolStripItemDisplayStyle.ImageAndText,
                TextImageRelation = TextImageRelation.ImageAboveText
            };
        }

        private void InitializeWorkspace()
        {
            var tabControl = new TabControl
            {
                Dock = DockStyle.Fill,
                Padding = new System.Drawing.Point(10, 5),
                BackColor = ColorScheme.GetColor("PanelBackground")
            };

            // Tab 1: Write Operation Designer
            var tabWriteOp = new TabPage("Write Operation Designer");
            var writeOpLabel = new Label { Text = "Write Operation Tab - To be implemented", Dock = DockStyle.Fill };
            tabWriteOp.Controls.Add(writeOpLabel);

            // Tab 2: Sector Management
            var tabSectorMgmt = new TabPage("Sector Management");
            var sectorLabel = new Label { Text = "Sector Management Tab - To be implemented", Dock = DockStyle.Fill };
            tabSectorMgmt.Controls.Add(sectorLabel);

            // Tab 3: Operation Monitor
            var tabMonitor = new TabPage("Operation Monitor");
            var monitorLabel = new Label { Text = "Operation Monitor Tab - To be implemented", Dock = DockStyle.Fill };
            tabMonitor.Controls.Add(monitorLabel);

            // Tab 4: Analytics & History
            var tabAnalytics = new TabPage("Analytics & History");
            var analyticsLabel = new Label { Text = "Analytics Tab - To be implemented", Dock = DockStyle.Fill };
            tabAnalytics.Controls.Add(analyticsLabel);

            tabControl.TabPages.AddRange(new TabPage[] { tabWriteOp, tabSectorMgmt, tabMonitor, tabAnalytics });
            _workspacePanel.Controls.Add(tabControl);
        }

        private void InitializeProperties()
        {
            var label = new Label
            {
                Text = "Properties Panel",
                Dock = DockStyle.Top,
                Padding = new Padding(10),
                Font = new System.Drawing.Font("Segoe UI", 11, System.Drawing.FontStyle.Bold)
            };
            _propertiesPanel.Controls.Add(label);

            var propGrid = new PropertyGrid
            {
                Dock = DockStyle.Fill,
                BackColor = ColorScheme.GetColor("PanelBackground")
            };
            _propertiesPanel.Controls.Add(propGrid);
        }

        private void ApplyTheme()
        {
            // Apply theme colors to form and controls
            this.BackColor = ColorScheme.GetColor("Background");
            this.ForeColor = ColorScheme.GetColor("Text");

            // TODO: Recursively apply theme to all child controls
        }

        private void RegisterShortcuts()
        {
            // Register keyboard shortcuts
            _shortcutManager.RegisterShortcut(Keys.Control | Keys.N, () => OnNewOperation());
            _shortcutManager.RegisterShortcut(Keys.Control | Keys.O, () => OnOpenOperation());
            _shortcutManager.RegisterShortcut(Keys.Control | Keys.S, () => OnSaveOperation());
            _shortcutManager.RegisterShortcut(Keys.Control | Keys.E, () => OnExecuteOperation());
            _shortcutManager.RegisterShortcut(Keys.Control | Keys.H, () => OnShowHistory());
            _shortcutManager.RegisterShortcut(Keys.F1, () => OnShowHelp());
            _shortcutManager.RegisterShortcut(Keys.F5, () => OnRefreshStatus());
        }

        // Event handlers for toolbar buttons
        private void OnNewOperation()
        {
            MessageBox.Show("New Operation", "MFWriter");
        }

        private void OnOpenOperation()
        {
            MessageBox.Show("Open Operation", "MFWriter");
        }

        private void OnSaveOperation()
        {
            MessageBox.Show("Save Operation", "MFWriter");
        }

        private void OnExecuteOperation()
        {
            MessageBox.Show("Execute Operation", "MFWriter");
        }

        private void OnShowHistory()
        {
            MessageBox.Show("Show History", "MFWriter");
        }

        private void OnShowHelp()
        {
            MessageBox.Show("Help - MFWriter v1.0\n\nMulti-Sector Data Writer for .NET Core", "Help");
        }

        private void OnRefreshStatus()
        {
            MessageBox.Show("Refreshing Status...", "MFWriter");
        }

        protected override void OnLoad(EventArgs e)
        {
            base.OnLoad(e);
            this.CenterToScreen();
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            base.OnFormClosing(e);
            // TODO: Perform cleanup, save state, etc.
        }
    }
}
