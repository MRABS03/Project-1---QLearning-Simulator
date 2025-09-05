import React, { useState, useEffect } from 'react';
import { Map, Brain, Settings, BarChart3, Play, Square } from 'lucide-react';
import GridVisualization from './components/GridVisualization';
import GridSetupPanel from './components/GridSetupPanel';
import TrainingPanel from './components/TrainingPanel';
import StatusDisplay from './components/StatusDisplay';
import { useGridWorld } from './hooks/useGridWorld';
import { useTraining } from './hooks/useTraining';
import './styles.css';

/**
 * Main application component for the Q-Learning GridWorld Simulator.
 * Handles grid setup, training logic, and visualization toggles.
 */
const GridWorldApp = () => {
  // =======================
  // State Declarations
  // =======================

  const [trainingComplete, setTrainingComplete] = useState(false);
  const [showQValues, setShowQValues] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);
  const [showPath, setShowPath] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [trainingStats, setTrainingStats] = useState(null);

  // =======================
  // Grid Management
  // =======================
  const {
    grid,
    gridSetup,
    setGridSetup,
    editMode,
    setEditMode,
    handleCellClick,
    setupGrid,
    clearGrid,
  } = useGridWorld();

  console.log('App component - grid state:', grid);
  console.log('App component - gridSetup:', gridSetup);

  /**
   * Handles grid setup and displays notification upon success.
   */
  const handleGridSetup = async () => {
    console.log('handleGridSetup called');
    await setupGrid();
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 2000);
  };

  /**
   * Handles cell clicks in the grid while considering training state.
   * @param {number} x - Row index of the clicked cell
   * @param {number} y - Column index of the clicked cell
   */
  const handleCellClickWithTraining = (x, y) => {
    console.log('Cell clicked:', x, y, 'Training active:', trainingActive);
    handleCellClick(x, y, trainingActive);
  };

  // =======================
  // Training Management
  // =======================
  const {
    qTable,
    policy,
    optimalPath,
    rewards,
    isTraining,
    trainingActive,
    autoStepping,
    currentEpisode,
    currentState,
    episodeReward,
    episodeSteps,
    lastAction,
    lastReward,
    trainParams,
    setTrainParams,
    stepSpeed,
    setStepSpeed,
    startTraining,
    executeTrainingStep,
    executeTrainingEpisode,
    executeCompleteTraining,
    stopTraining,
    toggleAutoStepping,
  } = useTraining(grid, () => setTrainingComplete(true)); // Callback after training

  /**
   * Stops training and marks training as complete.
   */
  const handleStopTraining = () => {
    stopTraining();
    setTrainingComplete(true);
  };

  // =======================
  // Effects
  // =======================

  // Fetch training status periodically while training is active
  useEffect(() => {
    let interval;
    if (trainingActive) {
      interval = setInterval(async () => {
        try {
          const response = await fetch("http://localhost:8000/train/status");
          const data = await response.json();
          setTrainingStats(data);
        } catch (error) {
          console.error("Failed to fetch training status:", error);
        }
      }, 1000); // update every second
    }
    return () => clearInterval(interval);
  }, [trainingActive]);

  // Check if backend API is reachable
  useEffect(() => {
    const checkAPI = async () => {
      try {
        const response = await fetch('http://localhost:8000/status');
        const data = await response.json();
        console.log('API Status check:', data);
      } catch (error) {
        console.error('API not reachable:', error);
      }
    };
    checkAPI();
  }, []);

  // Reset trainingComplete when training starts
  useEffect(() => {
    if (trainingActive) {
      setTrainingComplete(false);
    }
  }, [trainingActive]);

  // =======================
  // Render
  // =======================
  return (
    <div className="app-container">
      {/* Header Section */}
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Q-Learning GridWorld Simulator</h1>
          </div>
          <div className="header-controls">
            <div className="header-actions">
              <a href="/help.html" target="_blank" className="header-button">
                <Settings size={18} />
                <span>Help</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="app-content">
        {/* Debug Info Panel (Hidden by default) */}
        <div style={{
          position: 'fixed',
          top: '70px',
          left: '10px',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '10px',
          fontSize: '12px',
          zIndex: 1000,
          maxWidth: '300px',
          borderRadius: '8px',
          display: 'none'
        }}>
          <div>Grid loaded: {grid ? 'YES' : 'NO'}</div>
          <div>Grid rows: {grid?.rows || 'N/A'}</div>
          <div>Grid cols: {grid?.cols || 'N/A'}</div>
          <div>Grid cells: {grid?.cells?.length || 0}</div>
          <div>Setup rows: {gridSetup.rows}</div>
          <div>Setup cols: {gridSetup.cols}</div>
        </div>

        {/* Layout */}
        <div className="main-layout">
          {/* Grid Visualization */}
          <div className="grid-section" style={{ order: 2 }}>
            <div className="panel grid-panel">
              <div className="panel-header">
                <div className="view-controls">
                  <button
                    onClick={() => setShowQValues(!showQValues)}
                    className={`view-button ${showQValues ? 'active' : ''}`}
                  >
                    Q-Values
                  </button>
                  <button
                    onClick={() => setShowHeatmap(!showHeatmap)}
                    className={`view-button ${showHeatmap ? 'active' : ''}`}
                  >
                    Heatmap
                  </button>
                  <button
                    onClick={() => setShowPolicy(!showPolicy)}
                    className={`view-button ${showPolicy ? 'active' : ''}`}
                  >
                    Policy
                  </button>
                  <button
                    onClick={() => setShowPath(!showPath)}
                    className={`view-button ${showPath ? 'active' : ''}`}
                  >
                    Path
                  </button>
                </div>
              </div>

              <GridVisualization
                grid={grid}
                qTable={qTable}
                policy={policy}
                optimalPath={optimalPath}
                currentState={currentState}
                trainingActive={trainingActive}
                showQValues={showQValues}
                showPolicy={showPolicy}
                showPath={showPath}
                showHeatmap={showHeatmap}
                onCellClick={handleCellClickWithTraining}
              />
            </div>

            {/* Status Display after training */}
            {trainingComplete && (
              <StatusDisplay
                trainingActive={trainingActive}
                trainingComplete={trainingComplete}
                currentEpisode={currentEpisode}
                currentState={currentState}
                episodeReward={episodeReward}
                episodeSteps={episodeSteps}
                lastAction={lastAction}
                lastReward={lastReward}
                rewards={rewards}
                stats={trainingStats}
              />
            )}
          </div>

          {/* Control Panels */}
          <GridSetupPanel
            gridSetup={gridSetup}
            setGridSetup={setGridSetup}
            editMode={editMode}
            setEditMode={setEditMode}
            trainingActive={trainingActive}
            onSetupGrid={handleGridSetup}
            onClearGrid={clearGrid}
          />

          <TrainingPanel
            trainParams={trainParams}
            setTrainParams={setTrainParams}
            trainingActive={trainingActive}
            autoStepping={autoStepping}
            stepSpeed={stepSpeed}
            setStepSpeed={setStepSpeed}
            isTraining={isTraining}
            grid={grid}
            onStartTraining={startTraining}
            onExecuteStep={executeTrainingStep}
            onExecuteEpisode={executeTrainingEpisode}
            onExecuteComplete={executeCompleteTraining}
            onToggleAutoStepping={toggleAutoStepping}
            onStopTraining={handleStopTraining}
          />

          {/* Status Display during training */}
          {trainingActive && !trainingComplete && (
            <StatusDisplay
              trainingActive={trainingActive}
              trainingComplete={trainingComplete}
              currentEpisode={currentEpisode}
              currentState={currentState}
              episodeReward={episodeReward}
              episodeSteps={episodeSteps}
              lastAction={lastAction}
              lastReward={lastReward}
              rewards={rewards}
              stats={trainingStats}
            />
          )}
        </div>

        {/* Notification for grid setup */}
        {showNotification && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50">
            Grid has been successfully set!
          </div>
        )}
      </div>
    </div>
  );
};

export default GridWorldApp;
