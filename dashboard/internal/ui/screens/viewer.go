package screens

import (
	"strings"

	tea "github.com/charmbracelet/bubbletea"

	"github.com/careerhunter/dashboard/internal/theme"
)

// ViewerModel is the report detail viewer.
type ViewerModel struct {
	content   string
	lines     []string
	scrollPos int
	width     int
	height    int
}

// NewViewerModel creates a new viewer model.
func NewViewerModel() ViewerModel {
	return ViewerModel{}
}

// SetSize updates the terminal dimensions.
func (m *ViewerModel) SetSize(w, h int) {
	m.width = w
	m.height = h
}

// SetContent sets the report content to display.
func (m *ViewerModel) SetContent(content string) {
	m.content = content
	m.lines = strings.Split(content, "\n")
	m.scrollPos = 0
}

// Update handles key messages for the viewer.
func (m ViewerModel) Update(msg tea.Msg) (ViewerModel, tea.Cmd) {
	switch msg := msg.(type) {
	case tea.KeyMsg:
		switch msg.String() {
		case "up", "k":
			if m.scrollPos > 0 {
				m.scrollPos--
			}
		case "down", "j":
			maxScroll := max(0, len(m.lines)-m.visibleLines())
			if m.scrollPos < maxScroll {
				m.scrollPos++
			}
		case "pgup":
			m.scrollPos -= m.visibleLines()
			if m.scrollPos < 0 {
				m.scrollPos = 0
			}
		case "pgdown":
			m.scrollPos += m.visibleLines()
			maxScroll := max(0, len(m.lines)-m.visibleLines())
			if m.scrollPos > maxScroll {
				m.scrollPos = maxScroll
			}
		case "g":
			m.scrollPos = 0
		case "G":
			m.scrollPos = max(0, len(m.lines)-m.visibleLines())
		}
	}
	return m, nil
}

func (m ViewerModel) visibleLines() int {
	v := m.height - 3
	if v < 1 {
		return 20
	}
	return v
}

// View renders the report viewer.
func (m ViewerModel) View() string {
	var b strings.Builder

	// Title bar
	title := theme.TitleStyle.Render("Report Viewer")
	pos := theme.SubtitleStyle.Render(strings.Repeat(" ", 2) + "q/esc: back | j/k: scroll | g/G: top/bottom")
	b.WriteString(title + pos + "\n")
	b.WriteString(theme.DimStyle.Render(strings.Repeat("─", min(m.width, 100))) + "\n")

	// Content
	visible := m.visibleLines()
	endIdx := min(m.scrollPos+visible, len(m.lines))

	for i := m.scrollPos; i < endIdx; i++ {
		line := m.lines[i]
		// Basic markdown-ish highlighting
		if strings.HasPrefix(line, "# ") {
			b.WriteString(theme.TitleStyle.Render(line) + "\n")
		} else if strings.HasPrefix(line, "## ") {
			styled := theme.SubtitleStyle.Bold(true).Render(line)
			b.WriteString(styled + "\n")
		} else if strings.HasPrefix(line, "### ") {
			styled := theme.SubtitleStyle.Render(line)
			b.WriteString(styled + "\n")
		} else if strings.HasPrefix(line, "|") {
			b.WriteString(theme.NormalStyle.Render(line) + "\n")
		} else {
			b.WriteString(theme.NormalStyle.Render(line) + "\n")
		}
	}

	// Pad
	for i := endIdx - m.scrollPos; i < visible; i++ {
		b.WriteString("\n")
	}

	// Scroll indicator
	scrollPct := 0
	if len(m.lines) > visible {
		scrollPct = m.scrollPos * 100 / (len(m.lines) - visible)
	}
	scrollInfo := theme.StatusBarStyle.Width(m.width).Render(
		strings.Repeat(" ", 2) + strings.Repeat("─", 20) + " " +
			string(rune('0'+scrollPct/10)) + string(rune('0'+scrollPct%10)) + "%" +
			" " + strings.Repeat("─", 20),
	)
	b.WriteString(scrollInfo)

	return b.String()
}
