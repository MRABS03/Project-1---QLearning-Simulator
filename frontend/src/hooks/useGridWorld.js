import { useState, useEffect } from 'react';
import { apiCall } from '../utils/api';

export const useGridWorld = () => {
  const [grid, setGrid] = useState(null);
  const [editMode, setEditMode] = useState('wall');

  const [gridSetup, setGridSetup] = useState({
    rows: 5,
    cols: 5,
    start: [0, 0],
    goal: [4, 4],
    walls: [[1, 1], [1, 2], [2, 1]],
    penalties: [[2, 2], [3, 1]],
    rewards: [[3, 3]]
  });

  const updateGridWithSetup = async (setup) => {
    try {
      const result = await apiCall('/grid', 'POST', setup);
      console.log('Grid update result:', result);
      if (result && result.grid) {
        setGrid(result.grid);
        return result;
      }
      return null;
    } catch (error) {
      console.error('Failed to update grid:', error);
      return null;
    }
  };

  const handleCellClick = (x, y, trainingActive = false) => {
    // Don't allow editing during training
    if (trainingActive) return;
    
    const newGridSetup = { ...gridSetup };
    
    // Remove from all arrays first
    newGridSetup.walls = newGridSetup.walls.filter(([wx, wy]) => !(wx === x && wy === y));
    newGridSetup.penalties = newGridSetup.penalties.filter(([px, py]) => !(px === x && py === y));
    newGridSetup.rewards = newGridSetup.rewards.filter(([rx, ry]) => !(rx === x && ry === y));
    
    // Handle start/goal (only one allowed)
    if (editMode === 'start') {
      newGridSetup.start = [x, y];
    } else if (editMode === 'goal') {
      newGridSetup.goal = [x, y];
    } else if (editMode === 'wall') {
      if (!(x === newGridSetup.start[0] && y === newGridSetup.start[1]) && 
          !(x === newGridSetup.goal[0] && y === newGridSetup.goal[1])) {
        newGridSetup.walls.push([x, y]);
      }
    } else if (editMode === 'penalty') {
      if (!(x === newGridSetup.start[0] && y === newGridSetup.start[1]) && 
          !(x === newGridSetup.goal[0] && y === newGridSetup.goal[1])) {
        newGridSetup.penalties.push([x, y]);
      }
    } else if (editMode === 'reward') {
      if (!(x === newGridSetup.start[0] && y === newGridSetup.start[1]) && 
          !(x === newGridSetup.goal[0] && y === newGridSetup.goal[1])) {
        newGridSetup.rewards.push([x, y]);
      }
    } else if (editMode === 'empty') {
      // Empty mode - just remove from all arrays (already done above)
    }
    
    setGridSetup(newGridSetup);
    updateGridWithSetup(newGridSetup);
  };

  const setupGrid = async () => {
    console.log('Setting up grid with:', gridSetup);
    return await updateGridWithSetup(gridSetup);
  };

  const clearGrid = async () => {
    const clearedSetup = {
      ...gridSetup,
      walls: [],
      penalties: [],
      rewards: [],
      start: [0, 0],
      goal: [gridSetup.rows - 1, gridSetup.cols - 1]
    };
    setGridSetup(clearedSetup);
    await updateGridWithSetup(clearedSetup);
  };

  // Initialize with default grid
  useEffect(() => {
    const initializeGrid = async () => {
      console.log('Initializing grid with setup:', gridSetup);
      const result = await apiCall('/grid', 'POST', gridSetup);
      console.log('Initialization result:', result);
      if (result && result.grid) {
        setGrid(result.grid);
      } else {
        console.error('Failed to initialize grid - no grid in response:', result);
      }
    };
    
    initializeGrid();
  }, []); // Remove gridSetup dependency to prevent infinite loop

  return {
    grid,
    gridSetup,
    setGridSetup,
    editMode,
    setEditMode,
    handleCellClick,
    setupGrid,
    clearGrid,
    updateGridWithSetup
  };
};