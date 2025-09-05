import React, { useState, useEffect } from 'react';
import {
  Brain,
  Play,
  Square,
  Pause,
  SkipForward,
  FastForward,
  StepForward
} from 'lucide-react';

/**
 * TrainingPanel Component
 *
 * Provides a right-side panel for step-by-step training control.
 * Includes parameter inputs, speed control, and training action buttons.
 */
const TrainingPanel = ({
  trainParams,
  setTrainParams,
  trainingActive,
  autoStepping,
  stepSpeed,
  setStepSpeed,
  isTraining,
  grid,
  onStartTraining,
  onExecuteStep,
  onExecuteEpisode,
  onExecuteComplete,
  onToggleAutoStepping,
  onStopTraining
}) => {
  const [isPanelOpen, setIsPanelOpen] = useState(true);

  // Handle adding/removing body class for open panel
  useEffect(() => {
    if (isPanelOpen) {
      document.body.classList.add('right-panel-open');
    } else {
      document.body.classList.remove('right-panel-open');
    }

    // Cleanup on unmount
    return () => document.body.classList.remove('right-panel-open');
  }, [isPanelOpen]);

  /**
   * Update training parameters
   * Automatically parses number values and enforces type for episodes
   */
  const handleParamChange = (param, value) => {
    setTrainParams({
      ...trainParams,
      [param]: param === 'episodes' ? parseInt(value) : parseFloat(value)
    });
  };

  // Define the available training parameters and their input constraints
  const trainingParams = [
    { key: 'alpha', label: 'Learning Rate (α)', step: '0.01', min: '0', max: '1' },
    { key: 'gamma', label: 'Discount Factor (γ)', step: '0.01', min: '0', max: '1' },
    { key: 'epsilon', label: 'Exploration (ε)', step: '0.01', min: '0', max: '1' },
    { key: 'episodes', label: 'Episodes', step: '1', min: '1', max: '1000' }
  ];

  return (
    <>
      {/* Toggle Button to open/close the training panel */}
      {/* Toggle Button to open/close the training panel */}
      <button
        className={`panel-toggle-btn-right ${isPanelOpen ? 'open' : ''}`}
        onClick={() => setIsPanelOpen(!isPanelOpen)}
        title={isPanelOpen ? "Close Training Panel" : "Open Training Panel"}
      >
        <div className={`arrow-right ${isPanelOpen ? 'open' : ''}`}></div>
      </button>

      {/* Right-side Panel */}
      <div className={`right-panel ${isPanelOpen ? 'open' : ''}`}>
        <div className="panel training-panel">
          <h3 className="panel-title">
            <Brain size={20} />
            Step-by-Step Training
          </h3>

          {/* Training Parameters Inputs */}
          <div className="training-params">
            {trainingParams.map(({ key, label, step, min, max }) => (
              <div key={key} className="param-input">
                <label className="input-label">
                  {label}: {trainParams[key]}
                </label>

                {/* Number input fields for parameters */}
                <input
                  type="number"
                  step={step}
                  min={min}
                  max={max}
                  value={trainParams[key]}
                  onChange={(e) => {
                    let newValue = e.target.value;

                    // Limit numeric values to 1 for non-episode parameters
                    if (key !== 'episodes' && parseFloat(newValue) > 1) {
                      newValue = 1;
                    }

                    handleParamChange(key, newValue);
                  }}
                  className="number-input"
                  disabled={trainingActive}
                />
              </div>
            ))}
          </div>

          {/* Auto-step speed control (visible during training) */}
          {trainingActive && (
            <div className="speed-control">
              <label className="input-label">Auto Step Speed (ms)</label>
              <input
                type="range"
                min="50"
                max="2000"
                value={stepSpeed}
                onChange={(e) => setStepSpeed(parseInt(e.target.value))}
                className="speed-slider"
              />
              <div className="speed-info">{stepSpeed}ms between steps</div>
            </div>
          )}

          {/* Training Action Buttons */}
          {!trainingActive ? (
            // Initialize Training Button
            <button
              onClick={onStartTraining}
              disabled={isTraining || !grid}
              className={`success-button ${isTraining || !grid ? 'disabled' : ''}`}
            >
              {isTraining ? (
                <>
                  <div className="spinner"></div>
                  Initializing...
                </>
              ) : (
                <>
                  <Play size={16} />
                  Initialize Training
                </>
              )}
            </button>
          ) : (
            // Training Control Buttons (Step, Episode, Auto, Complete, Stop)
            <div className="training-controls">
              <button
                onClick={onExecuteStep}
                className="control-button step-button"
                title="Execute one step"
              >
                <StepForward size={14} />
                Step
              </button>

              <button
                onClick={onExecuteEpisode}
                className="control-button episode-button"
                title="Execute one episode"
              >
                <SkipForward size={14} />
                Episode
              </button>

              <button
                onClick={onToggleAutoStepping}
                className={`control-button auto-button ${autoStepping ? 'active' : ''}`}
                title={autoStepping ? 'Pause auto-stepping' : 'Start auto-stepping'}
              >
                {autoStepping ? <Pause size={14} /> : <FastForward size={14} />}
                {autoStepping ? 'Pause' : 'Auto'}
              </button>

              <button
                onClick={onExecuteComplete}
                className="control-button complete-button"
                title="Execute Complete Training"
              >
                <SkipForward size={14} />
                Complete
              </button>

              <button
                onClick={onStopTraining}
                className="control-button stop-button"
                title="Stop training"
              >
                <Square size={14} />
                Stop
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default TrainingPanel;
