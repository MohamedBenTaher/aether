package usecase

import "errors"

var (
	ErrGoalNotFound    = errors.New("goal not found")
	ErrSubtaskNotFound = errors.New("subtask not found")
)
