package usecase

import (
	"context"

	"aether/backend/pkg/ai"
)

// GoalConversationUseCase runs one turn of the add-goal conversation via the AI agent.
type GoalConversationUseCase struct {
	agent ai.GoalConversationAgent
}

// NewGoalConversationUseCase returns a new GoalConversationUseCase. agent may be nil; then Turn returns ErrAINotConfigured.
func NewGoalConversationUseCase(agent ai.GoalConversationAgent) *GoalConversationUseCase {
	return &GoalConversationUseCase{agent: agent}
}

// Turn runs one conversation turn and returns the agent's response (follow-up message or ready_to_plan).
func (uc *GoalConversationUseCase) Turn(ctx context.Context, req ai.GoalConversationRequest) (*ai.GoalConversationResponse, error) {
	if uc.agent == nil {
		return nil, ErrAINotConfigured
	}
	return uc.agent.ConversationTurn(ctx, req)
}
