import React from 'react';

const GridCell = ({
  x,
  y,
  cellType,
  qTable,
  policy,
  optimalPath,
  currentState,
  trainingActive,
  showQValues,
  showPolicy,
  showPath,
  showHeatmap,
  onClick,
  cellSize
}) => {
  const cellKey = `${x},${y}`;

  /**
   * Returns the appropriate CSS classes based on the cell's type and state.
   */
  const getCellClasses = () => {
    let classes = 'modern-grid-cell';

    // Add type-based class
    switch (cellType) {
      case 'start': classes += ' cell-start'; break;
      case 'goal': classes += ' cell-goal'; break;
      case 'wall': classes += ' cell-wall'; break;
      case 'penalty': classes += ' cell-penalty'; break;
      case 'reward': classes += ' cell-reward'; break;
      default: classes += ' cell-empty';
    }

    // Highlight optimal path
    if (showPath && optimalPath.some(([px, py]) => px === x && py === y)) {
      classes += ' path-highlight';
    }

    // Highlight agent's current position during training
    if (trainingActive && currentState?.[0] === x && currentState?.[1] === y) {
      classes += ' agent-position';
    }

    // Add a visual indicator if training is active
    if (trainingActive) {
      classes += ' training-active';
    }

    return classes;
  };

  /**
   * Maps policy actions to directional arrows.
   */
  const getActionSymbol = (action) => {
    const symbols = { up: '↑', down: '↓', left: '←', right: '→' };
    return symbols[action] || '';
  };

  /**
   * Calculates a heatmap color based on Q-value intensity.
   * Positive values are green, negative values are red.
   */
  const getHeatmapColor = (value, minValue, maxValue) => {
    if (maxValue === minValue) return 'rgba(64, 64, 64, 0.8)'; // Neutral gray for uniform Q-values

    const normalizedValue = (value - minValue) / (maxValue - minValue);

    if (value >= 0) {
      const intensity = Math.min(normalizedValue, 1);
      return `rgba(34, 197, 94, ${0.6 + intensity * 0.4})`; // Green shades
    } else {
      const intensity = Math.min(Math.abs(normalizedValue), 1);
      return `rgba(239, 68, 68, ${0.6 + intensity * 0.4})`; // Red shades
    }
  };

  /**
   * Retrieves all Q-values from the table for global min/max scaling.
   */
  const getAllQValues = () => {
    const allValues = [];
    Object.values(qTable).forEach(actions => {
      Object.values(actions).forEach(value => allValues.push(value));
    });
    return allValues;
  };

  /**
   * Scales font sizes relative to the cell size for responsiveness.
   */
  const getFontSize = (baseSize) => {
    const scale = Math.max(0.5, Math.min(1.5, cellSize / 50));
    return Math.round(baseSize * scale);
  };

  /**
   * Renders the heatmap overlay for Q-values using absolute positioning and clip-path.
   */
  const renderHeatmap = () => {
    const cellQValues = qTable[cellKey] || {};
    const allValues = getAllQValues();
    const minValue = Math.min(...allValues, 0);
    const maxValue = Math.max(...allValues, 0);

    return (
      <div className="modern-heatmap-container">
        {/* Top triangle (up action) */}
        <div
          className="heatmap-triangle triangle-up"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '50%',
            backgroundColor: getHeatmapColor(cellQValues.up || 0, minValue, maxValue),
            clipPath: 'polygon(0% 0%, 50% 100%, 100% 0%)',
            
          }}
        />
        
        {/* Right triangle (right action) */}
        <div
          className="heatmap-triangle triangle-right"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            width: '50%',
            backgroundColor: getHeatmapColor(cellQValues.right || 0, minValue, maxValue),
            clipPath: 'polygon(100% 0%, 0% 50%, 100% 100%)'
          }}
        />
        
        {/* Bottom triangle (down action) */}
        <div
          className="heatmap-triangle triangle-down"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '50%',
            backgroundColor: getHeatmapColor(cellQValues.down || 0, minValue, maxValue),
            clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)'
          }}
        />
        
        {/* Left triangle (left action) */}
        <div
          className="heatmap-triangle triangle-left"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            width: '50%',
            backgroundColor: getHeatmapColor(cellQValues.left || 0, minValue, maxValue),
            clipPath: 'polygon(0% 0%, 100% 50%, 0% 100%)'
            
          }}
        />
      </div>
    );
  };
  /**
   * Renders Q-values numerically in each directional segment.
   */
  const renderQValues = () => {
    const cellQValues = qTable[cellKey] || {};
    const directions = ['up', 'right', 'down', 'left'];
    const fontSize = getFontSize(9);

    return (
      <div className="modern-qvalue-container">
        {directions.map(dir => (
          <div key={dir} className={`qvalue-segment qvalue-${dir}`}>
            <span className="qvalue-text" style={{ fontSize: `${fontSize}px` }}>
              {(cellQValues[dir] || 0).toFixed(1)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const cellPolicy = policy[cellKey];

  // Dynamic styles
  const cellStyle = { width: `${cellSize}px`, height: `${cellSize}px`, fontSize: `${getFontSize(14)}px` };
  const contentStyle = { fontSize: `${getFontSize(12)}px` };
  const coordinatesStyle = { fontSize: `${getFontSize(8)}px` };
  const policyArrowStyle = { fontSize: `${getFontSize(16)}px` };
  const agentIndicatorStyle = {
    width: `${Math.max(16, cellSize * 0.4)}px`,
    height: `${Math.max(16, cellSize * 0.4)}px`,
    fontSize: `${getFontSize(10)}px`
  };

  return (
    <div
      className={getCellClasses()}
      onClick={onClick}
      style={cellStyle}
    >
      {/* Cell type icons/text */}
      {cellType === 'start' && <div className="cell-content cell-start-content" style={contentStyle}>S</div>}
      {cellType === 'goal' && <div className="cell-content cell-goal-content" style={contentStyle}>G</div>}
      {cellType === 'wall' && <div className="cell-content cell-wall-content" style={contentStyle}>■</div>}
      {cellType === 'penalty' && <div className="cell-content cell-penalty-content" style={contentStyle}>-20</div>}
      {cellType === 'reward' && <div className="cell-content cell-reward-content" style={contentStyle}>+1</div>}

{/* Q-values visualization */}
{showQValues && ['empty', 'penalty', 'reward'].includes(cellType) && renderQValues()}

{/* Heatmap visualization */}
{showHeatmap && ['empty', 'penalty', 'reward'].includes(cellType) && renderHeatmap()}


      {/* Policy arrow display */}
      {showPolicy && cellPolicy && cellType !== 'wall' && (
        <div className="policy-arrow-modern" style={policyArrowStyle}>
          {getActionSymbol(cellPolicy)}
        </div>
      )}

      {/* Coordinates (only for empty cells without overlays) */}
      {cellType === 'empty' && !showQValues && !showHeatmap && (
        <div className="cell-coordinates" style={coordinatesStyle}>{x},{y}</div>
      )}

      {/* Agent indicator during training */}
      {trainingActive && currentState?.[0] === x && currentState?.[1] === y && (
        <div className="agent-indicator" style={agentIndicatorStyle}>
          A
        </div>
      )}
    </div>
  );
};

export default GridCell;
