package main

import (
	"fmt"
	"os"
	"os/exec"
	"runtime"

	tea "github.com/charmbracelet/bubbletea"

	"github.com/careerhunter/dashboard/internal/data"
	"github.com/careerhunter/dashboard/internal/model"
	"github.com/careerhunter/dashboard/internal/ui/screens"
)

type viewState int

const (
	viewPipeline viewState = iota
	viewReport
)

type mainModel struct {
	view         viewState
	pipeline     screens.PipelineModel
	viewer       screens.ViewerModel
	apps         []model.Application
	trackerPath  string
	width        int
	height       int
}

type reportLoadedMsg struct {
	content string
	err     error
}

func initialModel(trackerPath string) mainModel {
	apps, err := data.ParseApplications(trackerPath)
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error loading tracker: %v\n", err)
		apps = []model.Application{}
	}

	return mainModel{
		view:        viewPipeline,
		pipeline:    screens.NewPipelineModel(apps),
		viewer:      screens.NewViewerModel(),
		apps:        apps,
		trackerPath: trackerPath,
	}
}

func (m mainModel) Init() tea.Cmd {
	return nil
}

func (m mainModel) Update(msg tea.Msg) (tea.Model, tea.Cmd) {
	switch msg := msg.(type) {
	case tea.WindowSizeMsg:
		m.width = msg.Width
		m.height = msg.Height
		m.pipeline.SetSize(msg.Width, msg.Height)
		m.viewer.SetSize(msg.Width, msg.Height)
		return m, nil

	case tea.KeyMsg:
		switch msg.String() {
		case "ctrl+c":
			return m, tea.Quit
		}

		if m.view == viewPipeline {
			switch msg.String() {
			case "enter":
				// Open report viewer
				if app := m.pipeline.SelectedApp(); app != nil && app.ReportPath != "" {
					content, err := os.ReadFile(app.ReportPath)
					if err != nil {
						m.viewer.SetContent(fmt.Sprintf("Error loading report: %v", err))
					} else {
						m.viewer.SetContent(string(content))
					}
					m.view = viewReport
					return m, nil
				}
			case "o":
				// Open URL (placeholder)
				return m, nil
			case "q":
				return m, tea.Quit
			}

			var cmd tea.Cmd
			m.pipeline, cmd = m.pipeline.Update(msg)
			return m, cmd

		} else if m.view == viewReport {
			switch msg.String() {
			case "q", "escape":
				m.view = viewPipeline
				return m, nil
			}

			var cmd tea.Cmd
			m.viewer, cmd = m.viewer.Update(msg)
			return m, cmd
		}
	}

	return m, nil
}

func (m mainModel) View() string {
	switch m.view {
	case viewReport:
		return m.viewer.View()
	default:
		return m.pipeline.View()
	}
}

// openURL opens a URL in the default browser.
func openURL(url string) error {
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "darwin":
		cmd = exec.Command("open", url)
	case "linux":
		cmd = exec.Command("xdg-open", url)
	default:
		return fmt.Errorf("unsupported platform: %s", runtime.GOOS)
	}
	return cmd.Start()
}

func main() {
	trackerPath := "../data/applications.md"
	if len(os.Args) > 1 {
		trackerPath = os.Args[1]
	}

	p := tea.NewProgram(
		initialModel(trackerPath),
		tea.WithAltScreen(),
	)

	if _, err := p.Run(); err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}
}
