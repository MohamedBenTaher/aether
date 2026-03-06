// Package date provides flexible parsing of target dates for goal planning.
// Accepts YYYY-MM-DD or natural language like "today", "next week", "in 2 months".
package date

import (
	"regexp"
	"strings"
	"time"
)

// Resolve interprets the user's target date string and returns a concrete date (UTC, midnight).
// Accepts:
//   - Strict: 2006-01-02, 2026-06-30
//   - Relative: today, tomorrow, next week, next month, next monday (case-insensitive)
//   - Relative with number: in 2 days, in 3 weeks, in 1 month, 2 weeks from now
//   - Same-day with time: in 2 hours, in 30 minutes (returns today)
func Resolve(input string, now time.Time) (time.Time, error) {
	t, _, err := ResolveWithBudget(input, now)
	return t, err
}

// ResolveWithBudget parses the same inputs as Resolve and additionally returns a time budget in minutes
// when the user says e.g. "in 2 hours" or "in 30 minutes". For those, the date is today and the budget is set.
// For other inputs, timeBudgetMinutes is 0.
func ResolveWithBudget(input string, now time.Time) (date time.Time, timeBudgetMinutes int, err error) {
	s := strings.TrimSpace(input)
	if s == "" {
		return time.Time{}, 0, ErrInvalidDate
	}

	// 1. Try strict YYYY-MM-DD first
	if t, err := time.Parse("2006-01-02", s); err == nil {
		return t.UTC().Truncate(24 * time.Hour), 0, nil
	}
	if t, err := time.Parse("2006-01-02", strings.ReplaceAll(s, " ", "")); err == nil {
		return t.UTC().Truncate(24 * time.Hour), 0, nil
	}

	lower := strings.ToLower(s)
	base := now.UTC().Truncate(24 * time.Hour)

	// 2. "in N hours" or "in N minutes" → same day, with budget
	if mins := parseTimeBudget(lower); mins > 0 {
		return base, mins, nil
	}

	// 3. Normalize for relative date parsing
	switch {
	case matches(lower, "today"):
		return base, 0, nil
	case matches(lower, "tomorrow"):
		return base.AddDate(0, 0, 1), 0, nil
	case matches(lower, "next week", "in a week", "in 1 week", "in one week"):
		return base.AddDate(0, 0, 7), 0, nil
	case matches(lower, "next month", "in a month", "in 1 month", "in one month"):
		return base.AddDate(0, 1, 0), 0, nil
	case matches(lower, "next year", "in a year", "in 1 year"):
		return base.AddDate(1, 0, 0), 0, nil
	case matches(lower, "next monday"):
		return nextWeekday(base, time.Monday), 0, nil
	case matches(lower, "next friday"):
		return nextWeekday(base, time.Friday), 0, nil
	case matches(lower, "end of the month", "by end of the month", "by the end of the month"):
		// Last day of current month
		last := time.Date(base.Year(), base.Month()+1, 0, 0, 0, 0, 0, time.UTC)
		return last, 0, nil
	}

	// 4. "in N days/weeks/months" or "N days from now"
	if t, ok := parseRelativeDuration(lower, base); ok {
		return t, 0, nil
	}

	// 5. "end of June", "by the end of June", "by end of [month]"
	if t, ok := parseEndOfMonth(lower, base); ok {
		return t, 0, nil
	}

	return time.Time{}, 0, ErrInvalidDate
}

func matches(s string, phrases ...string) bool {
	for _, p := range phrases {
		if s == p || strings.HasPrefix(s, p+" ") || strings.HasSuffix(s, " "+p) {
			return true
		}
	}
	return false
}

var (
	reInDays   = regexp.MustCompile(`(?:in\s+)?(\d+)\s*day(?:s)?(?:\s+from\s+now)?`)
	reInWeeks  = regexp.MustCompile(`(?:in\s+)?(\d+)\s*week(?:s)?(?:\s+from\s+now)?`)
	reInMonths = regexp.MustCompile(`(?:in\s+)?(\d+)\s*month(?:s)?(?:\s+from\s+now)?`)
	// "in 2 hours", "in 30 minutes", "2 hours" — must check before "in N days"
	reInHours   = regexp.MustCompile(`(?:in\s+)?(\d+)\s*h(?:our)?(?:s)?`)
	reInMinutes = regexp.MustCompile(`(?:in\s+)?(\d+)\s*m(?:in(?:ute)?s?)?`)
	// "end of june", "by the end of june", "by end of march"
	reEndOfMonth = regexp.MustCompile(`(?:by\s+(?:the\s+)?)?end\s+of\s+(january|february|march|april|may|june|july|august|september|october|november|december)`)
)

var monthNames = map[string]int{
	"january": 1, "february": 2, "march": 3, "april": 4, "may": 5, "june": 6,
	"july": 7, "august": 8, "september": 9, "october": 10, "november": 11, "december": 12,
}

// parseTimeBudget returns minutes when input is like "in 2 hours" or "in 30 minutes"; 0 otherwise.
func parseTimeBudget(s string) int {
	if m := reInHours.FindStringSubmatch(s); len(m) == 2 {
		n := atoi(m[1])
		if n > 0 && n <= 24*7 {
			return n * 60
		}
	}
	if m := reInMinutes.FindStringSubmatch(s); len(m) == 2 {
		n := atoi(m[1])
		if n > 0 && n <= 24*60 {
			return n
		}
	}
	return 0
}

func parseRelativeDuration(s string, base time.Time) (time.Time, bool) {
	if m := reInMonths.FindStringSubmatch(s); len(m) == 2 {
		n := atoi(m[1])
		if n > 0 && n <= 24 {
			return base.AddDate(0, n, 0), true
		}
	}
	if m := reInWeeks.FindStringSubmatch(s); len(m) == 2 {
		n := atoi(m[1])
		if n > 0 && n <= 104 {
			return base.AddDate(0, 0, n*7), true
		}
	}
	if m := reInDays.FindStringSubmatch(s); len(m) == 2 {
		n := atoi(m[1])
		if n > 0 && n <= 365 {
			return base.AddDate(0, 0, n), true
		}
	}
	return time.Time{}, false
}

// parseEndOfMonth parses "end of june", "by the end of june", "by end of march" etc.
// Returns the last day of that month in the current year, or next year if the month has already passed.
func parseEndOfMonth(s string, base time.Time) (time.Time, bool) {
	m := reEndOfMonth.FindStringSubmatch(s)
	if len(m) != 2 {
		return time.Time{}, false
	}
	monthNum, ok := monthNames[strings.ToLower(m[1])]
	if !ok {
		return time.Time{}, false
	}
	year := base.Year()
	// If that month has already passed this year, use next year (e.g. "end of June" when today is July -> next June)
	if int(base.Month()) > monthNum {
		year++
	}
	// First day of next month minus one day = last day of target month
	last := time.Date(year, time.Month(monthNum+1), 0, 0, 0, 0, 0, time.UTC)
	return last, true
}

func atoi(s string) int {
	var n int
	for _, c := range s {
		if c >= '0' && c <= '9' {
			n = n*10 + int(c-'0')
		}
	}
	return n
}

func nextWeekday(from time.Time, weekday time.Weekday) time.Time {
	days := int(weekday - from.Weekday())
	if days <= 0 {
		days += 7
	}
	return from.AddDate(0, 0, days)
}

// ErrInvalidDate is returned when the input cannot be resolved to a date.
var ErrInvalidDate = &ResolveError{Msg: "could not understand the date. Try 'today', 'in 2 hours', 'next week', or a date like 2026-06-30."}

type ResolveError struct {
	Msg string
}

func (e *ResolveError) Error() string {
	return e.Msg
}
