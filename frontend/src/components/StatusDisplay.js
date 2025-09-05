import React from 'react';
import { TrendingUp } from 'lucide-react';

/**
 * StatusDisplay Component
 * 
 * Displays training status during training and a rewards chart after training is complete.
 * Shows episode info, current agent position, rewards, steps, last action, and last reward.
 */
const StatusDisplay = ({
  trainingActive,
  trainingComplete,
  currentEpisode,
  currentState,
  episodeReward,
  episodeSteps,
  lastAction,
  lastReward,
  rewards,
  stats
}) => {

  /**
   * Render Rewards Chart
   * 
   * Uses an SVG polyline and circles to plot rewards across episodes.
   * Gradient stroke shows increasing rewards visually.
   * Labels display max, min, and total number of episodes.
   */
  const renderRewardsChart = () => {
    if (!rewards || rewards.length === 0) {
      return (
        <div className="chart-container">
          <div className="chart-empty">
            <div className="text-gray-400 text-sm">No training data available</div>
          </div>
        </div>
      );
    }

    const maxReward = Math.max(...rewards);
    const minReward = Math.min(...rewards);
    const range = maxReward - minReward || 1; // Avoid division by zero

    return (
      <div className="chart-container">
        <svg width="100%" height="100%" className="chart-svg">
          {/* Gradient for polyline */}
          <defs>
            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>

          {/* Reward line */}
          <polyline
            fill="none"
            stroke="url(#lineGradient)"
            strokeWidth="3"
            points={rewards.map((reward, idx) => {
              const x = (idx / Math.max(rewards.length - 1, 1)) * 95 + 2.5;
              const y = 90 - ((reward - minReward) / range) * 80;
              return `${x}%,${y}%`;
            }).join(' ')}
          />

          {/* Reward points */}
          {rewards.map((reward, idx) => {
            const x = (idx / Math.max(rewards.length - 1, 1)) * 95 + 2.5;
            const y = 90 - ((reward - minReward) / range) * 80;
            return (
              <circle
                key={idx}
                cx={`${x}%`}
                cy={`${y}%`}
                r="3"
                fill="#10b981"
                className="chart-point"
              />
            );
          })}
        </svg>

        {/* Chart labels */}
        <div className="chart-labels">
          <div className="chart-label chart-label-top">Max: {maxReward.toFixed(2)}</div>
          <div className="chart-label chart-label-bottom">Min: {minReward.toFixed(2)}</div>
          <div className="chart-label chart-label-right">Episodes: {rewards.length}</div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Training Status Panel - visible during active training */}
      {trainingActive && !trainingComplete && (
        <div className="panel status-panel">
          <h3 className="panel-title">Training Status</h3>

          <div className="status-grid">
            {/* Current Episode */}
            <div className="status-item">
              <span className="status-label">Episode:</span>
              <span className="status-value">{currentEpisode}</span>
            </div>

            {/* Current Agent Position */}
            <div className="status-item">
              <span className="status-label">Position:</span>
              <span className="status-value">
                {currentState ? `(${currentState[0]}, ${currentState[1]})` : 'N/A'}
              </span>
            </div>            

            {/* Last Action taken */}
            {lastAction && (
              <div className="status-item">
                <span className="status-label">Last Action:</span>
                <span className="status-value">{lastAction}</span>
              </div>
            )}


            
          </div>
        </div>
      )}

      {/* Rewards Chart Panel - visible after training is complete */}
      {trainingComplete && rewards && rewards.length > 0 && (
        <div className="results-container">
          <div className="panel chart-panel">
            <h3 className="panel-title">
              <TrendingUp size={20} />
              Training Results: Episodes vs.Rewards
            </h3>
            {renderRewardsChart()}
          </div>
        </div>
      )}
    </>
  );
};

export default StatusDisplay;
