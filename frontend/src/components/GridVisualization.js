import React, { useState, useEffect } from 'react';
import GridCell from './GridCell';

const GridVisualization = ({
  grid,
  qTable,
  policy,
  optimalPath,
  currentState,
  trainingActive,
  showQValues,
  showPolicy,
  showPath,
  showHeatmap,
  onCellClick,
  props
}) => {
  
  const [cellSize, setCellSize] = useState(50);
  
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 600) setCellSize(30);
      else if (width < 900) setCellSize(40);
      else setCellSize(50);
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getCellType = (x, y) => {
    if (!grid) return 'empty';
    const cell = grid.cells.find(c => c.x === x && c.y === y);
    return cell ? cell.type : 'empty';
  };

  const renderGrid = () => {
    if (!grid) return <div className="text-center p-4 text-gray-400">No grid loaded</div>;
    
    return (
      <div className="modern-grid-container">
        <div className="grid-wrapper">
          <div className="modern-grid">
          {Array.from({ length: grid.rows }, (_, x) => (
            <div key={x} className="grid-row">
              {Array.from({ length: grid.cols }, (_, y) => (
                <GridCell
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  cellType={getCellType(x, y)}
                  qTable={qTable}
                  policy={policy}
                  optimalPath={optimalPath}
                  currentState={currentState}
                  trainingActive={trainingActive}
                  showQValues={showQValues}
                  showPolicy={showPolicy}
                  showPath={showPath}
                  showHeatmap={showHeatmap}
                  onClick={() => onCellClick(x, y)}
                />
              ))}
            </div>
          ))}
        </div>
        </div>
        
      </div>
    );
  };

  return (
    <div className="grid-display">
      {renderGrid()}
      
      
    </div>
  );
};

export default GridVisualization;