package handlers

import (
	"time"
)

// parseDate parses a date string in YYYY-MM-DD format to time.Time
// This is a utility function used by handlers to parse date input
func parseDate(dateStr string) (time.Time, error) {
	// dateStr is the date string in YYYY-MM-DD format
	// time.Parse requires a reference time to determine the layout
	t, err := time.Parse("2006-01-02", dateStr)
	if err != nil {
		return time.Time{}, err
	}
	return t, nil
}

// FormatDate formats a time.Time to YYYY-MM-DD string format
// This is a utility function used to format dates for output
func FormatDate(t time.Time) string {
	// t is the time to format
	return t.Format("2006-01-02")
}
