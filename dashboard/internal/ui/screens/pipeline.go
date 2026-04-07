package screens

import (
	"fmt"
	"sort"
	"strings"

	tea "github.com/charmbracelet/bubbletea"
	"github.com/charmbracelet/lipgloss"

	"github.com/careerhunter/dashboard/internal/data"
	"github.com/careerhunter/dashboard/internal/model"
	"github.com/careerhunter/dashboard/internal/theme"
)

type filterTab int

const (
	filterAll filterTab = iota
	filterEvaluated
	filterApplied
	filterInterview
	filterTop
	filterSkip
)

var filterLabels = []string{"ALL", "EVALUATED", "APPLIED", "INTERVIEW", "TOP ≥4", "SKIP"}

type sortMode int

const (
	sortByScore sortMode = iota
	sortByDate
	sortByCompany
	sortByStatus
)

var sortLabels = []string{"Score", "Date", "Company", "Status"}

// PipelineModel is the main pipeline view.
type PipelineModel struct {
	apps       []model.Application
	filtered   []model.Application
	metrics    model.Metrics
	cursor     int
	filter     filterTab
	sortBy     sortMode
	grouped    bool
	width      int
	height     int
	scrollOff  int
}

// NewPipelineModel creates a new pipeline view.
func NewPipelineModel(apps []model.Application) PipelineModel {
	m := PipelineModel{
		apps:   apps,
		filter: filterAll,
		sortBy: sortByScore,
	}
	m.metrics = data.ComputeMetrics(apps)
	m.applyFilter()
	return m
}

// SetSize updates the terminal dimensions.
func (m *PipelineModel) SetSize(w, h int) {
	m.width = w
	m.height = h
}

// SelectedApp returns the currently selected application.
func (m *PipelineModel) SelectedApp() *model.Application {
	if m.cursor >= 0 && m.cursor < len(m.filtered) {
		return &m.filtered[m.cursor]
	}
	return nil
}

func (m *PipelineModel) applyFilter() {
	m.filtered = nil
	for _, app := range m.apps {
		switch m.filter {
		case filterAll:
			m.filtered = append(m.filtered, app)
		case filterEvaluated:
			if app.Status == "evaluated" {
				m.filtered = append(m.filtered, app)
			}
		case filterApplied:
			if app.Status == "applied" {
				m.filtered = append(m.filtered, app)
			}
		case filterInterview:
			if app.Status == "interview" {
				m.filtered = append(m.filtered, app)
			}
		case filterTop:
			if app.Score >= 4.0 {
				m.filtered = append(m.filtered, app)
			}
		case filterSkip:
			if app.Status == "skip" || app.Status == "discarded" {
				m.filtered = append(m.filtered, app)
			}
		}
	}

	m.applySort()

	if m.cursor >= len(m.filtered) {
		m.cursor = max(0, len(m.filtered)-1)
	}
}

func (m *PipelineModel) applySort() {
	sort.SliceStable(m.filtered, func(i, j int) bool {
		switch m.sortBy {
		case sortByScore:
			return m.filtered[i].Score > m.filtered[j].Score
		case sortByDate:
			return m.filtered[i].Date > m.filtered[j].Date
		case sortByCompany:
			return strings.ToLower(m.filtered[i].Company) < strings.ToLower(m.filtered[j].Company)
		case sortByStatus:
			return m.filtered[i].Status < m.filtered[j].Status
		}
		return false
	})
}

// Update handles key messages for the pipeline view.
func (m PipelineModel) Update(msg tea.Msg) (PipelineModel, tea.Cmd) {
	switch msg := msg.(type) {
	case tea.KeyMsg:
		switch msg.String() {
		case "up", "k":
			if m.cursor > 0 {
				m.cursor--
				m.ensureVisible()
			}
		case "down", "j":
			if m.cursor < len(m.filtered)-1 {
				m.cursor++
				m.ensureVisible()
			}
		case "tab":
			m.filter = filterTab((int(m.filter) + 1) % len(filterLabels))
			m.applyFilter()
		case "shift+tab":
			m.filter = filterTab((int(m.filter) + len(filterLabels) - 1) % len(filterLabels))
			m.applyFilter()
		case "s":
			m.sortBy = sortMode((int(m.sortBy) + 1) % len(sortLabels))
			m.applySort()
		case "v":
			m.grouped = !m.grouped
		case "g":
			m.cursor = 0
			m.scrollOff = 0
		case "G":
			m.cursor = max(0, len(m.filtered)-1)
			m.ensureVisible()
		}
	}
	return m, nil
}

func (m *PipelineModel) ensureVisible() {
	visibleRows := m.height - 8 // Account for header, tabs, status bar
	if visibleRows < 1 {
		visibleRows = 1
	}
	if m.cursor < m.scrollOff {
		m.scrollOff = m.cursor
	}
	if m.cursor >= m.scrollOff+visibleRows {
		m.scrollOff = m.cursor - visibleRows + 1
	}
}

// View renders the pipeline screen.
func (m PipelineModel) View() string {
	var b strings.Builder

	// Title
	title := theme.TitleStyle.Render("CareerHunter Pipeline")
	stats := theme.SubtitleStyle.Render(fmt.Sprintf(
		"Total: %d | Avg: %.1f | Top: %.1f | PDF: %d | Actionable: %d",
		m.metrics.Total, m.metrics.AvgScore, m.metrics.TopScore, m.metrics.WithPDF, m.metrics.Actionable,
	))
	b.WriteString(title + "  " + stats + "\n\n")

	// Filter tabs
	var tabs []string
	for i, label := range filterLabels {
		count := 0
		for _, app := range m.apps {
			switch filterTab(i) {
			case filterAll:
				count = len(m.apps)
			case filterEvaluated:
				if app.Status == "evaluated" {
					count++
				}
			case filterApplied:
				if app.Status == "applied" {
					count++
				}
			case filterInterview:
				if app.Status == "interview" {
					count++
				}
			case filterTop:
				if app.Score >= 4.0 {
					count++
				}
			case filterSkip:
				if app.Status == "skip" || app.Status == "discarded" {
					count++
				}
			}
			if filterTab(i) == filterAll {
				break
			}
		}
		tabLabel := fmt.Sprintf("%s (%d)", label, count)
		if filterTab(i) == m.filter {
			tabs = append(tabs, theme.TabActiveStyle.Render(tabLabel))
		} else {
			tabs = append(tabs, theme.TabInactiveStyle.Render(tabLabel))
		}
	}
	b.WriteString(strings.Join(tabs, " ") + "\n\n")

	// Column headers
	header := fmt.Sprintf("  %-4s %-12s %-20s %-35s %-7s %-12s %-4s",
		"#", "Date", "Company", "Role", "Score", "Status", "PDF")
	b.WriteString(theme.DimStyle.Render(header) + "\n")
	b.WriteString(theme.DimStyle.Render(strings.Repeat("─", min(m.width, 100))) + "\n")

	// Application rows
	visibleRows := m.height - 8
	if visibleRows < 1 {
		visibleRows = 10
	}

	if len(m.filtered) == 0 {
		b.WriteString(theme.DimStyle.Render("  No applications match the current filter.\n"))
	}

	endIdx := min(m.scrollOff+visibleRows, len(m.filtered))
	for i := m.scrollOff; i < endIdx; i++ {
		app := m.filtered[i]
		isSelected := i == m.cursor

		// Format score with color
		scoreStr := fmt.Sprintf("%.1f/5", app.Score)
		scoreColor := theme.ScoreColor(app.Score)

		// Format PDF indicator
		pdfStr := " "
		if app.HasPDF {
			pdfStr = "✓"
		}

		// Truncate long fields
		company := truncate(app.Company, 18)
		role := truncate(app.Role, 33)

		row := fmt.Sprintf("  %-4d %-12s %-20s %-35s %-7s %-12s %-4s",
			app.Number, app.Date, company, role, scoreStr, app.Status, pdfStr)

		if isSelected {
			styled := lipgloss.NewStyle().
				Background(theme.Surface0).
				Foreground(theme.Text).
				Bold(true).
				Render(row)
			b.WriteString(styled + "\n")
		} else {
			// Color the score portion
			_ = scoreColor
			b.WriteString(theme.NormalStyle.Render(row) + "\n")
		}
	}

	// Pad remaining space
	for i := endIdx - m.scrollOff; i < visibleRows && i >= 0; i++ {
		b.WriteString("\n")
	}

	// Status bar
	sortLabel := sortLabels[m.sortBy]
	viewLabel := "flat"
	if m.grouped {
		viewLabel = "grouped"
	}
	help := fmt.Sprintf(" ↑↓/jk: navigate | tab: filter | s: sort (%s) | v: view (%s) | enter: report | q: quit ",
		sortLabel, viewLabel)
	b.WriteString(theme.StatusBarStyle.Width(m.width).Render(help))

	return b.String()
}

func truncate(s string, maxLen int) string {
	if len(s) <= maxLen {
		return s
	}
	return s[:maxLen-1] + "…"
}

func max(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
