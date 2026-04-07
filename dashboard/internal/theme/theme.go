package theme

import "github.com/charmbracelet/lipgloss"

// Style helpers for the dashboard UI.

var (
	TitleStyle = lipgloss.NewStyle().
			Foreground(Mauve).
			Bold(true).
			Padding(0, 1)

	SubtitleStyle = lipgloss.NewStyle().
			Foreground(Subtext0).
			Padding(0, 1)

	SelectedStyle = lipgloss.NewStyle().
			Foreground(Text).
			Background(Surface0).
			Bold(true).
			Padding(0, 1)

	NormalStyle = lipgloss.NewStyle().
			Foreground(Text).
			Padding(0, 1)

	DimStyle = lipgloss.NewStyle().
			Foreground(Overlay0).
			Padding(0, 1)

	StatusBarStyle = lipgloss.NewStyle().
			Foreground(Text).
			Background(Surface0).
			Padding(0, 1)

	TabActiveStyle = lipgloss.NewStyle().
			Foreground(Base).
			Background(Blue).
			Bold(true).
			Padding(0, 1)

	TabInactiveStyle = lipgloss.NewStyle().
			Foreground(Subtext0).
			Background(Surface0).
			Padding(0, 1)

	HelpStyle = lipgloss.NewStyle().
			Foreground(Overlay1).
			Padding(0, 1)
)

// StatusColor returns the Catppuccin color for a given application status.
func StatusColor(status string) lipgloss.Color {
	switch status {
	case "evaluated":
		return Blue
	case "applied":
		return Sky
	case "responded":
		return Teal
	case "interview":
		return Green
	case "offer":
		return Yellow
	case "rejected":
		return Red
	case "discarded":
		return Overlay0
	case "skip":
		return Mauve
	default:
		return Subtext0
	}
}

// StatusBadge returns a styled status badge string.
func StatusBadge(status string) string {
	color := StatusColor(status)
	return lipgloss.NewStyle().
		Foreground(Base).
		Background(color).
		Bold(true).
		Padding(0, 1).
		Render(status)
}

// ScoreColor returns a color based on score value.
func ScoreColor(score float64) lipgloss.Color {
	switch {
	case score >= 4.5:
		return Green
	case score >= 4.0:
		return Teal
	case score >= 3.5:
		return Yellow
	case score >= 3.0:
		return Peach
	default:
		return Red
	}
}
