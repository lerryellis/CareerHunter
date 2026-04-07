package model

// Application represents a single job application entry in the tracker.
type Application struct {
	Number     int
	Date       string
	Company    string
	Role       string
	Score      float64
	Status     string
	HasPDF     bool
	ReportPath string
	Notes      string
}

// ReportSummary holds extracted metadata from a report file.
type ReportSummary struct {
	Archetype string
	TLDR      string
	Remote    string
	CompRange string
}

// Metrics holds aggregate pipeline statistics.
type Metrics struct {
	Total      int
	ByStatus   map[string]int
	AvgScore   float64
	TopScore   float64
	WithPDF    int
	Actionable int
}
