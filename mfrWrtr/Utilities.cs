using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

namespace MFWriter.Desktop
{
    /// <summary>
    /// Centralized color scheme management for application theming
    /// </summary>
    public static class ColorScheme
    {
        private static Dictionary<string, Color> _lightTheme = new()
        {
            ["Background"] = Color.FromArgb(245, 245, 245),      // #F5F5F5
            ["PanelBackground"] = Color.White,                   // #FFFFFF
            ["Toolbar"] = Color.FromArgb(50, 50, 50),           // #323232
            ["Text"] = Color.FromArgb(33, 33, 33),              // #212121
            ["Accent"] = Color.FromArgb(25, 118, 210),          // #1976D2
            ["Success"] = Color.FromArgb(76, 175, 80),          // #4CAF50
            ["Warning"] = Color.FromArgb(255, 152, 0),          // #FF9800
            ["Error"] = Color.FromArgb(244, 67, 54),            // #F44336
            ["Border"] = Color.FromArgb(224, 224, 224),         // #E0E0E0
            ["Hover"] = Color.FromArgb(240, 240, 240)           // #F0F0F0
        };

        private static Dictionary<string, Color> _darkTheme = new()
        {
            ["Background"] = Color.FromArgb(30, 30, 30),        // #1E1E1E
            ["PanelBackground"] = Color.FromArgb(45, 45, 45),   // #2D2D2D
            ["Toolbar"] = Color.FromArgb(37, 37, 37),           // #252525
            ["Text"] = Color.FromArgb(224, 224, 224),           // #E0E0E0
            ["Accent"] = Color.FromArgb(66, 165, 245),          // #42A5F5
            ["Success"] = Color.FromArgb(129, 199, 132),        // #81C784
            ["Warning"] = Color.FromArgb(255, 167, 38),         // #FFA726
            ["Error"] = Color.FromArgb(239, 83, 80),            // #EF5350
            ["Border"] = Color.FromArgb(66, 66, 66),            // #424242
            ["Hover"] = Color.FromArgb(66, 66, 66)              // #424242
        };

        private static bool _isDarkTheme = false;

        public static Color GetColor(string colorName)
        {
            var theme = _isDarkTheme ? _darkTheme : _lightTheme;
            return theme.TryGetValue(colorName, out var color) ? color : Color.Black;
        }

        public static void SetDarkTheme(bool isDark)
        {
            _isDarkTheme = isDark;
        }

        public static bool IsDarkTheme => _isDarkTheme;
    }

    /// <summary>
    /// Manages application theming, applying colors and styles to UI controls
    /// </summary>
    public class ThemeManager
    {
        public void ApplyTheme(Control control, bool isDarkTheme = false)
        {
            ColorScheme.SetDarkTheme(isDarkTheme);
            ApplyThemeRecursive(control);
        }

        private void ApplyThemeRecursive(Control control)
        {
            // Apply theme to current control
            switch (control)
            {
                case Form form:
                    form.BackColor = ColorScheme.GetColor("Background");
                    form.ForeColor = ColorScheme.GetColor("Text");
                    break;
                case Panel panel:
                    panel.BackColor = ColorScheme.GetColor("PanelBackground");
                    break;
                case Label label:
                    label.BackColor = ColorScheme.GetColor("Background");
                    label.ForeColor = ColorScheme.GetColor("Text");
                    break;
                case Button button:
                    button.BackColor = ColorScheme.GetColor("Accent");
                    button.ForeColor = Color.White;
                    break;
                case TextBox textBox:
                    textBox.BackColor = ColorScheme.GetColor("PanelBackground");
                    textBox.ForeColor = ColorScheme.GetColor("Text");
                    textBox.BorderStyle = BorderStyle.FixedSingle;
                    break;
                case StatusStrip statusStrip:
                    statusStrip.BackColor = ColorScheme.GetColor("Toolbar");
                    statusStrip.ForeColor = Color.White;
                    break;
                case MenuStrip menuStrip:
                    menuStrip.BackColor = ColorScheme.GetColor("Toolbar");
                    menuStrip.ForeColor = Color.White;
                    break;
                case ToolStrip toolStrip:
                    toolStrip.BackColor = ColorScheme.GetColor("Toolbar");
                    toolStrip.ForeColor = Color.White;
                    break;
            }

            // Recursively apply to child controls
            foreach (Control child in control.Controls)
            {
                ApplyThemeRecursive(child);
            }
        }

        public void ToggleDarkTheme(Form mainForm)
        {
            bool newTheme = !ColorScheme.IsDarkTheme;
            ApplyTheme(mainForm, newTheme);
            mainForm.Invalidate(true);
        }
    }

    /// <summary>
    /// Manages keyboard shortcuts throughout the application
    /// </summary>
    public class ShortcutManager
    {
        private Dictionary<Keys, Action> _shortcuts = new();

        public void RegisterShortcut(Keys keyCombo, Action action)
        {
            _shortcuts[keyCombo] = action;
        }

        public void UnregisterShortcut(Keys keyCombo)
        {
            _shortcuts.Remove(keyCombo);
        }

        public bool TryExecuteShortcut(KeyEventArgs e)
        {
            Keys combo = e.KeyCode | (e.Control ? Keys.Control : 0) | (e.Alt ? Keys.Alt : 0) | (e.Shift ? Keys.Shift : 0);

            if (_shortcuts.TryGetValue(combo, out var action))
            {
                action?.Invoke();
                e.Handled = true;
                return true;
            }

            return false;
        }

        public IEnumerable<(Keys combo, string description)> GetRegisteredShortcuts()
        {
            foreach (var kvp in _shortcuts)
            {
                yield return (kvp.Key, kvp.Value.Method.Name);
            }
        }
    }

    /// <summary>
    /// Helper for displaying formatted message boxes
    /// </summary>
    public static class MessageBoxHelper
    {
        public static void ShowSuccess(string message, string title = "Success")
        {
            MessageBox.Show(message, title, MessageBoxButtons.OK, MessageBoxIcon.Information);
        }

        public static void ShowError(string message, string title = "Error")
        {
            MessageBox.Show(message, title, MessageBoxButtons.OK, MessageBoxIcon.Error);
        }

        public static void ShowWarning(string message, string title = "Warning")
        {
            MessageBox.Show(message, title, MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }

        public static DialogResult ShowQuestion(string message, string title = "Question")
        {
            return MessageBox.Show(message, title, MessageBoxButtons.YesNo, MessageBoxIcon.Question);
        }
    }
}
