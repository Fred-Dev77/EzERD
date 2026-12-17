package main

import (
	"context"
	"encoding/base64"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx context.Context
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// stripBase64Header removes data URL prefixes like "data:image/png;base64,"
func stripBase64Header(data string) string {
	if idx := strings.Index(data, ";base64,"); idx != -1 {
		return data[idx+8:]
	}
	if idx := strings.Index(data, ","); idx != -1 && strings.HasPrefix(data, "data:") {
		return data[idx+1:]
	}
	return data
}

// SavePNGDialog opens a native save file dialog and writes the PNG
func (a *App) SavePNGDialog(base64Data string, defaultFilename string) (string, error) {
	if defaultFilename == "" {
		defaultFilename = fmt.Sprintf("EzERD_diagram_%d.png", time.Now().Unix())
	}
	if !strings.HasSuffix(strings.ToLower(defaultFilename), ".png") {
		defaultFilename += ".png"
	}

	homeDir, _ := os.UserHomeDir()
	downloadsDir := filepath.Join(homeDir, "Downloads")

	chosenPath, err := runtime.SaveFileDialog(a.ctx, runtime.SaveDialogOptions{
		DefaultDirectory: downloadsDir,
		DefaultFilename:  defaultFilename,
		Title:            "Export ER Diagram as PNG",
		Filters: []runtime.FileFilter{
			{DisplayName: "PNG Images (*.png)", Pattern: "*.png"},
		},
	})
	if err != nil {
		return "", err
	}
	if chosenPath == "" {
		// User cancelled
		return "", nil
	}

	if !strings.HasSuffix(strings.ToLower(chosenPath), ".png") {
		chosenPath += ".png"
	}

	cleanData := stripBase64Header(base64Data)
	bytes, err := base64.StdEncoding.DecodeString(cleanData)
	if err != nil {
		return "", fmt.Errorf("failed to decode base64 image: %w", err)
	}

	err = os.WriteFile(chosenPath, bytes, 0644)
	if err != nil {
		return "", fmt.Errorf("failed to write file: %w", err)
	}

	return chosenPath, nil
}

// SavePNGToDownloads saves the PNG directly into the user's Downloads directory
func (a *App) SavePNGToDownloads(base64Data string, filename string) (string, error) {
	if filename == "" {
		filename = fmt.Sprintf("EzERD_diagram_%d.png", time.Now().Unix())
	}
	if !strings.HasSuffix(strings.ToLower(filename), ".png") {
		filename += ".png"
	}

	homeDir, err := os.UserHomeDir()
	if err != nil {
		return "", err
	}
	downloadsDir := filepath.Join(homeDir, "Downloads")
	if err := os.MkdirAll(downloadsDir, 0755); err != nil {
		return "", err
	}

	targetPath := filepath.Join(downloadsDir, filename)

	cleanData := stripBase64Header(base64Data)
	bytes, err := base64.StdEncoding.DecodeString(cleanData)
	if err != nil {
		return "", fmt.Errorf("failed to decode base64 image: %w", err)
	}

	if err := os.WriteFile(targetPath, bytes, 0644); err != nil {
		return "", fmt.Errorf("failed to write file: %w", err)
	}

	return targetPath, nil
}

// SaveSVGDialog opens a save dialog for saving vector SVG
func (a *App) SaveSVGDialog(svgContent string, defaultFilename string) (string, error) {
	if defaultFilename == "" {
		defaultFilename = fmt.Sprintf("EzERD_diagram_%d.svg", time.Now().Unix())
	}
	if !strings.HasSuffix(strings.ToLower(defaultFilename), ".svg") {
		defaultFilename += ".svg"
	}

	homeDir, _ := os.UserHomeDir()
	downloadsDir := filepath.Join(homeDir, "Downloads")

	chosenPath, err := runtime.SaveFileDialog(a.ctx, runtime.SaveDialogOptions{
		DefaultDirectory: downloadsDir,
		DefaultFilename:  defaultFilename,
		Title:            "Export ER Diagram as SVG",
		Filters: []runtime.FileFilter{
			{DisplayName: "SVG Vector Images (*.svg)", Pattern: "*.svg"},
		},
	})
	if err != nil {
		return "", err
	}
	if chosenPath == "" {
		return "", nil
	}

	if !strings.HasSuffix(strings.ToLower(chosenPath), ".svg") {
		chosenPath += ".svg"
	}

	err = os.WriteFile(chosenPath, []byte(svgContent), 0644)
	if err != nil {
		return "", err
	}

	return chosenPath, nil
}

// OpenInFileManager opens the directory of the specified file in the system file manager
func (a *App) OpenInFileManager(filePath string) error {
	if filePath == "" {
		return errors.New("empty path")
	}

	dir := filePath
	fi, err := os.Stat(filePath)
	if err == nil && !fi.IsDir() {
		dir = filepath.Dir(filePath)
	}

	cmd := exec.Command("xdg-open", dir)
	return cmd.Start()
}

// ReadDiagramFile opens a file selection dialog and returns the text
func (a *App) ReadDiagramFile() (string, error) {
	homeDir, _ := os.UserHomeDir()
	chosenPath, err := runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		DefaultDirectory: homeDir,
		Title:            "Open Mermaid Diagram File",
		Filters: []runtime.FileFilter{
			{DisplayName: "Mermaid & Text Files (*.mmd;*.mermaid;*.txt;*.md)", Pattern: "*.mmd;*.mermaid;*.txt;*.md"},
			{DisplayName: "All Files (*.*)", Pattern: "*.*"},
		},
	})
	if err != nil {
		return "", err
	}
	if chosenPath == "" {
		return "", nil
	}

	data, err := os.ReadFile(chosenPath)
	if err != nil {
		return "", err
	}
	return string(data), nil
}

// SaveDiagramFile saves diagram code to a .mmd file
func (a *App) SaveDiagramFile(content string, defaultFilename string) (string, error) {
	if defaultFilename == "" {
		defaultFilename = "diagram.mmd"
	}
	if !strings.HasSuffix(strings.ToLower(defaultFilename), ".mmd") {
		defaultFilename += ".mmd"
	}

	homeDir, _ := os.UserHomeDir()
	chosenPath, err := runtime.SaveFileDialog(a.ctx, runtime.SaveDialogOptions{
		DefaultDirectory: homeDir,
		DefaultFilename:  defaultFilename,
		Title:            "Save Mermaid Diagram Code",
		Filters: []runtime.FileFilter{
			{DisplayName: "Mermaid Files (*.mmd)", Pattern: "*.mmd"},
			{DisplayName: "All Files (*.*)", Pattern: "*.*"},
		},
	})
	if err != nil {
		return "", err
	}
	if chosenPath == "" {
		return "", nil
	}

	err = os.WriteFile(chosenPath, []byte(content), 0644)
	if err != nil {
		return "", err
	}
	return chosenPath, nil
}
