import { useState, useEffect } from 'react';
import { apiCall } from '../utils/api';

export const useTraining = (grid, onTrainingComplete) => {
  // Training state
  const [qTable, setQTable] = useState({});
  const [policy, setPolicy] = useState({});
  const [optimalPath, setOptimalPath] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [isTraining, setIsTraining] = useState(false);

  // Step-by-step training state
  const [trainingActive, setTrainingActive] = useState(false);
  const [autoStepping, setAutoStepping] = useState(false);
  const [stepSpeed, setStepSpeed] = useState(500);
  const [currentEpisode, setCurrentEpisode] = useState(0);
  const [targetEpisodes, setTargetEpisodes] = useState(0);
  const [currentState, setCurrentState] = useState(null);
  const [episodeReward, setEpisodeReward] = useState(0);
  const [episodeSteps, setEpisodeSteps] = useState(0);
  const [lastAction, setLastAction] = useState(null);
  const [lastReward, setLastReward] = useState(null);
  const [trainingComplete, setTrainingComplete] = useState(false);

  // Training parameters
  const [trainParams, setTrainParams] = useState({
    alpha: 0.1,
    gamma: 0.6,
    epsilon: 0.9,
    episodes: 100
  });

  // Check if training should complete based on episode count
  useEffect(() => {
    if (trainingActive && currentEpisode >= trainParams.episodes) {
      completeTraining();
    }
  }, [currentEpisode, trainParams.episodes, trainingActive]);

  // Auto-stepping logic
  useEffect(() => {
    let interval;
    if (autoStepping && trainingActive && currentEpisode < trainParams.episodes) {
      interval = setInterval(() => {
        executeTrainingStep();
      }, stepSpeed);
    } else if (autoStepping && currentEpisode >= trainParams.episodes) {
      // Stop auto-stepping when episodes are complete
      setAutoStepping(false);
    }
    return () => clearInterval(interval);
  }, [autoStepping, trainingActive, stepSpeed, currentEpisode, trainParams.episodes]);

  // Function to handle training completion
  const completeTraining = () => {
    setTrainingActive(false);
    setAutoStepping(false);
    setTrainingComplete(true);
    if (onTrainingComplete) onTrainingComplete();
  };

  const startTraining = async () => {
    setIsTraining(true);
    
    try {
      const result = await apiCall('/train/start', 'POST', trainParams);
      console.log('Training initialization result:', result);
      
      if (!result.error) {
        setTrainingActive(true);
        setCurrentEpisode(0);
        setTargetEpisodes(trainParams.episodes);
        setCurrentState(grid ? [0, 0] : null); // Default to start position
        setEpisodeReward(0);
        setEpisodeSteps(0);
        setRewards([]);
        setTrainingComplete(false);
      } else {
        console.error('Training initialization error:', result.error);
      }
    } catch (error) {
      console.error('Training initialization failed:', error);
    } finally {
      setIsTraining(false);
    }
  };

  const executeTrainingStep = async () => {
    if (!trainingActive || currentEpisode >= trainParams.episodes) return;
    
    try {
      const result = await apiCall('/train/step', 'POST');
      console.log('Training step result:', result);
      
      if (!result.error && result.status !== 'Training not active. Call /train/start first') {
        if (result.q_table) setQTable(result.q_table);
        if (result.policy) setPolicy(result.policy);
        if (result.optimal_path) setOptimalPath(result.optimal_path);
        
        setCurrentEpisode(result.current_episode || 0);
        setCurrentState(result.current_state);
        setEpisodeReward(result.episode_reward || 0);
        setEpisodeSteps(result.episode_steps || 0);
        setLastAction(result.action_taken);
        setLastReward(result.reward_received);
        
        if (result.episode_complete) {
          const newRewards = [...rewards];
          if (newRewards.length <= result.current_episode) {
            newRewards.push(result.episode_reward);
            setRewards(newRewards);
          }
        }
        
        // Check if training should complete after this step
        if (result.current_episode >= trainParams.episodes) {
          completeTraining();
        }
      }
    } catch (error) {
      console.error('Training step failed:', error);
    }
  };

  const executeTrainingEpisode = async () => {
    if (!trainingActive || currentEpisode >= trainParams.episodes) return;
    
    try {
      const result = await apiCall('/train/episode', 'POST');
      console.log('Training episode result:', result);
      
      if (!result.error) {
        if (result.q_table) setQTable(result.q_table);
        if (result.policy) setPolicy(result.policy);
        if (result.optimal_path) setOptimalPath(result.optimal_path);
        
        const newEpisode = result.current_episode || 0;
        setCurrentEpisode(newEpisode);
        setCurrentState(result.current_state);
        setEpisodeReward(result.episode_reward || 0);
        setEpisodeSteps(result.episode_steps || 0);
        
        const newRewards = [...rewards, result.episode_reward];
        setRewards(newRewards);
        
        // Check if training should complete after this episode
        if (newEpisode >= trainParams.episodes) {
          completeTraining();
        }
      }
    } catch (error) {
      console.error('Training episode failed:', error);
    }
  };

  const executeCompleteTraining = async () => {
    if (!grid) {
      console.warn("No grid set for training.");
      return;
    }

    try {
      // Define the training parameters
      const params = {
        alpha: trainParams.alpha,
        gamma: trainParams.gamma,
        epsilon: trainParams.epsilon,
        episodes: trainParams.episodes
      };

      console.log("Starting complete training with params:", params);

      const response = await fetch("http://localhost:8000/train/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params)
      });

      if (!response.ok) {
        throw new Error(`Training failed with status ${response.status}`);
      }

      const data = await response.json();
      console.log("Batch training result:", data);

      // Update state with results from backend
      setPolicy(data.policy);
      setQTable(data.q_table);
      setOptimalPath(data.optimal_path);
      setRewards(data.rewards);
      setCurrentEpisode(trainParams.episodes);

      // Complete the training
      completeTraining();
      alert(`Training complete: ${trainParams.episodes} episodes`);
    } catch (error) {
      console.error("Error during batch training:", error);
      alert("Failed to complete training.");
    }
  };

  const stopTraining = async () => {
    setAutoStepping(false);
    
    try {
      await apiCall('/train/stop', 'POST');
      setTrainingActive(false);
      setCurrentState(null);
      setEpisodeReward(0);
      setEpisodeSteps(0);
      setLastAction(null);
      setLastReward(null);
    } catch (error) {
      console.error('Stop training failed:', error);
    }
  };

  const toggleAutoStepping = () => {
    if (currentEpisode >= trainParams.episodes) {
      // Don't allow auto-stepping if episodes are complete
      setAutoStepping(false);
      return;
    }
    setAutoStepping(!autoStepping);
  };

  // Reset training data when grid changes
  useEffect(() => {
    if (grid) {
      setQTable({});
      setPolicy({});
      setOptimalPath([]);
      setRewards([]);
      setTrainingComplete(false);
      setCurrentEpisode(0);
    }
  }, [grid]);

  return {
    qTable,
    policy,
    optimalPath,
    rewards,
    isTraining,
    trainingActive,
    autoStepping,
    stepSpeed,
    setStepSpeed,
    currentEpisode,
    targetEpisodes,
    currentState,
    episodeReward,
    episodeSteps,
    lastAction,
    lastReward,
    trainParams,
    setTrainParams,
    startTraining,
    executeTrainingStep,
    executeTrainingEpisode,
    executeCompleteTraining,
    stopTraining,
    toggleAutoStepping,
    trainingComplete
  };
};