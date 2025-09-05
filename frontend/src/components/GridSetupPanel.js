import React, { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';

/**
 * GridSetupPanel Component
 * 
 * This panel allows users to configure the grid size and edit mode
 * (start, goal, wall, reward, penalty, empty) before training.
 */
const GridSetupPanel = ({
  gridSetup,
  setGridSetup,
  editMode,
  setEditMode,
  trainingActive,
  onSetupGrid,
  onClearGrid
}) => {
  const [isPanelOpen, setIsPanelOpen] = useState(true);

  /**
   * Effect to toggle a CSS class on the body when panel is open
   * Helps with layout adjustments when left panel is visible
   */
  useEffect(() => {
    if (isPanelOpen) {
      document.body.classList.add('left-panel-open');
    } else {
      document.body.classList.remove('left-panel-open');
    }

    return () => {
      document.body.classList.remove('left-panel-open');
    };
  }, [isPanelOpen]);

  /**
   * Handle changes to grid size (rows or columns)
   * Ensures existing elements do not go out of bounds
   */
const handleSizeChange = (dimension, value) => {
  // Ensure minimum size of 2
  const newValue = Math.max(2, parseInt(value, 10));
  const newSetup = { ...gridSetup, [dimension]: newValue };

  if (dimension === 'rows') {
    newSetup.walls = gridSetup.walls.filter(([x, y]) => x < newValue && y < gridSetup.cols);
    newSetup.penalties = gridSetup.penalties.filter(([x, y]) => x < newValue && y < gridSetup.cols);
    newSetup.rewards = gridSetup.rewards.filter(([x, y]) => x < newValue && y < gridSetup.cols);
    newSetup.start = gridSetup.start[0] >= newValue ? [0, 0] : gridSetup.start;
    newSetup.goal = gridSetup.goal[0] >= newValue ? [newValue - 1, gridSetup.cols - 1] : gridSetup.goal;
  } else if (dimension === 'cols') {
    newSetup.walls = gridSetup.walls.filter(([x, y]) => x < gridSetup.rows && y < newValue);
    newSetup.penalties = gridSetup.penalties.filter(([x, y]) => x < gridSetup.rows && y < newValue);
    newSetup.rewards = gridSetup.rewards.filter(([x, y]) => x < gridSetup.rows && y < newValue);
    newSetup.start = gridSetup.start[1] >= newValue ? [0, 0] : gridSetup.start;
    newSetup.goal = gridSetup.goal[1] >= newValue ? [gridSetup.rows - 1, newValue - 1] : gridSetup.goal;
  }

  setGridSetup(newSetup);
};


  // Edit mode options
  const editModeOptions = [
    { mode: 'start', label: 'Start', className: 'edit-button-start' },
    { mode: 'goal', label: 'Goal', className: 'edit-button-goal' },
    { mode: 'wall', label: 'Wall', className: 'edit-button-wall' },
    { mode: 'penalty', label: 'Penalty', className: 'edit-button-penalty' },
    { mode: 'reward', label: 'Reward', className: 'edit-button-reward' },
    { mode: 'empty', label: 'Empty', className: 'edit-button-empty' }
  ];

  return (
    <>
      {/* Toggle Panel Button */}
      <button
        className={`panel-toggle-btn ${isPanelOpen ? 'open' : ''}`}
        onClick={() => setIsPanelOpen(!isPanelOpen)}
        title={isPanelOpen ? "Close Grid Setup Panel" : "Open Grid Setup Panel"}
      >
        <div className={`arrow-left ${isPanelOpen ? 'open' : ''}`}></div>
      </button>

      {/* Left Panel */}
      <div className={`left-panel ${isPanelOpen ? 'open' : ''}`}>
        <div className="panel setup-panel">
          <h3 className="panel-title">
            <Settings size={20} />
            Grid Setup
          </h3>

          {/* Edit Mode Section */}
          <div className="edit-mode-section">
            <label className="input-label">
              Edit Mode {trainingActive ? '(Disabled during training)' : '(Click cells to modify)'}:
            </label>
            <div className="edit-mode-grid">
              {editModeOptions.map(({ mode, label, className }) => (
                <button
                  key={mode}
                  onClick={() => !trainingActive && setEditMode(mode)}
                  disabled={trainingActive}
                  className={`edit-button ${className} ${editMode === mode ? 'active' : ''} ${trainingActive ? 'disabled' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="edit-mode-info">
              Selected: <strong>{editMode.toUpperCase()}</strong>
              {!trainingActive && ' - Click on grid cells to place'}
            </div>
          </div>

          {/* Grid Size Controls */}
          <div className="grid-size-controls">
            {['rows', 'cols'].map((dim) => (
              <div key={dim} className="size-input">
                <label className="input-label">{dim.charAt(0).toUpperCase() + dim.slice(1)}: {gridSetup[dim]}</label>
                <input
                type="range"
                min="2"   // <-- Minimum enforced
                max="10"
                value={gridSetup[dim]}
                onChange={(e) => handleSizeChange(dim, Number(e.target.value))}
                className="slider-input"
                disabled={trainingActive}
              />

              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <button
            onClick={onSetupGrid}
            disabled={trainingActive}
            className={`primary-button ${trainingActive ? 'disabled' : ''}`}
          >
            Apply Grid Changes
          </button>

          <button
            onClick={onClearGrid}
            disabled={trainingActive}
            className={`danger-button ${trainingActive ? 'disabled' : ''}`}
          >
            Clear All
          </button>
        </div>
      </div>
    </>
  );
};

export default GridSetupPanel;
