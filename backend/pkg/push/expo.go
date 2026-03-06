package push

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
)

const expoPushURL = "https://exp.host/--/api/v2/push/send"

// ExpoClient sends push notifications via Expo Push Service.
type ExpoClient struct {
	HTTPClient *http.Client
}

// NewExpoClient returns a new ExpoClient with default HTTP client.
func NewExpoClient() *ExpoClient {
	return &ExpoClient{HTTPClient: http.DefaultClient}
}

// expoMessage is the request body for a single notification.
type expoMessage struct {
	To    string                 `json:"to"`
	Title string                 `json:"title,omitempty"`
	Body  string                 `json:"body,omitempty"`
	Data  map[string]interface{} `json:"data,omitempty"`
}

// Send sends one push notification to the given Expo push token. Title and body can be empty.
// If goalID is non-empty, it is included in the data payload so the app can open that goal on tap.
func (c *ExpoClient) Send(token, title, body string, goalID string) error {
	if token == "" {
		return fmt.Errorf("push: empty token")
	}
	payload := expoMessage{To: token, Title: title, Body: body}
	if goalID != "" {
		payload.Data = map[string]interface{}{"goalId": goalID}
	}
	bodyBytes, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	req, err := http.NewRequest(http.MethodPost, expoPushURL, bytes.NewReader(bodyBytes))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("push: expo API returned %d", resp.StatusCode)
	}
	return nil
}
