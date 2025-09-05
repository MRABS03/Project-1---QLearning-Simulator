import asyncio
from typing import List, Tuple, Dict, Any, Optional
from collections import defaultdict

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# === your classes ===
from Cell import Cell
from GridWorld import GridWorld
from Agent import QAgent

from config import (default_alpha, default_gamma, 
                    default_epsilon, default_decay_rate, 
                    default_up, default_down, 
                    default_left, default_right, 
                    default_minimum_epsilon,default_episodes)


# ----------------------------------------------------------------------
# FastAPI setup + CORS
# ----------------------------------------------------------------------
app = FastAPI(title="GridWorld Q-Learning API (REST edition)")
origins = [
    "http://localhost:3000",   # frontend (React, etc.)
    "http://127.0.0.1:3000",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ----------------------------------------------------------------------
# Global runtime state
# ----------------------------------------------------------------------
env: Optional[GridWorld] = None
agent: Optional[QAgent] = None
episode_rewards: List[float] = []
current_state: Optional[Tuple[int, int]] = None
current_episode: int = 0

# Step-by-step training state
training_active: bool = False
training_params: Optional[Dict] = None
episode_state: Optional[Tuple[int, int]] = None
episode_reward: float = 0.0
episode_steps: int = 0
target_episodes: int = 0


# ----------------------------------------------------------------------
# Models
# ----------------------------------------------------------------------
class GridSetup(BaseModel):
    rows: int
    cols: int
    start: Tuple[int, int]
    goal: Tuple[int, int]
    walls: List[Tuple[int, int]] = Field(default_factory=list)
    penalties: List[Tuple[int, int]] = Field(default_factory=list)
    rewards: List[Tuple[int, int]] = Field(default_factory=list)


class TrainParams(BaseModel):
    alpha: float = default_alpha
    gamma: float = default_gamma
    epsilon: float = default_epsilon
    episodes: int = default_episodes


class StepResponse(BaseModel):
    status: str
    current_episode: int
    current_state: Optional[Tuple[int, int]]
    episode_reward: float
    episode_steps: int
    action_taken: Optional[str] = None
    reward_received: Optional[float] = None
    is_terminal: bool = False
    episode_complete: bool = False
    training_complete: bool = False
    q_table: Optional[Dict[str, Dict[str, float]]] = None
    policy: Optional[Dict[str, str]] = None
    optimal_path: Optional[List[List[int]]] = None
    epsilon:float


# ----------------------------------------------------------------------
# Helpers
# ----------------------------------------------------------------------
def serialize_q_table(q_table: Dict[Tuple[int, int], Dict[str, float]]) -> Dict[str, Dict[str, float]]:
    """Convert tuple keys to strings for JSON."""
    return {f"{k[0]},{k[1]}": {a: float(v) for a, v in acts.items()} for k, acts in q_table.items()}


def get_grid_meta() -> Dict[str, Any]:
    """Export grid info for frontend drawing."""
    assert env is not None
    cells = []
    for x in range(env.rows):
        for y in range(env.cols):
            c = env._grid[x][y]
            cells.append({"x": x, "y": y, "type": c.type.value})
    return {
        "rows": env.rows,
        "cols": env.cols,
        "start": env.start,
        "goal": env.goal,
        "cells": cells,
    }


def reset_training_state():
    """Reset all training-related global state."""
    global training_active, training_params, episode_state, episode_reward, episode_steps, target_episodes
    training_active = False
    training_params = None
    episode_state = None
    episode_reward = 0.0
    episode_steps = 0
    target_episodes = 0


# ----------------------------------------------------------------------
# Core endpoints (REST style)
# ----------------------------------------------------------------------
@app.post("/grid")
async def set_grid(data: GridSetup):
    """
    Initialises the grid base on user design.
    """
    #return {"message": "Grid set successfully"}
    global env, agent, episode_rewards, current_state, current_episode
    env = GridWorld(
        rows=data.rows,
        cols=data.cols,
        start=data.start,
        goal=data.goal,
        penalties=data.penalties,
        walls=data.walls,
        rewards=data.rewards,
    )
    agent = None
    episode_rewards = []
    current_state = None
    current_episode = 0
    reset_training_state()

    return {"status": "Grid setup complete", "grid": get_grid_meta()}


@app.post("/train/start")
async def start_training(params: TrainParams):
    """Initialize step-by-step training."""
    global agent, env, episode_rewards, current_state, current_episode
    global training_active, training_params, episode_state, episode_reward, episode_steps, target_episodes
    
    if env is None:
        return {"error": "Set the grid first via /grid"}

    # Initialize agent and training state
    agent = QAgent(alpha=params.alpha, gamma=params.gamma, epsilon=params.epsilon)
    episode_rewards = []
    current_episode = 0
    
    # Set up step-by-step training state
    training_active = True
    training_params = params.dict()
    target_episodes = params.episodes
    episode_state = env.start
    episode_reward = 0.0
    episode_steps = 0
    current_state = env.start

    return {
        "status": "Training initialized - ready for step-by-step execution",
        "total_episodes": params.episodes,
        "current_episode": 0,
        "training_active": True
    }


@app.post("/train/step")
async def training_step():
    """
    Trains the agent step by step.
    Waits for user next step command.
    """
    global agent, env, current_episode, episode_rewards, current_state,target_episodes
    
    if not agent or not env:
        return {"error": "Training not active. Call /train/start first"}
    
    # If training already completed, return completion response
    if current_episode >= target_episodes:
        training_active = False
        return StepResponse(
            status="Training complete",
            current_episode=current_episode,
            current_state=None,
            episode_reward=sum(episode_rewards) if episode_rewards else 0,
            episode_steps=len(episode_rewards),
            training_complete=True,
            q_table=serialize_q_table(agent.q_table),
            policy={f"{k[0]},{k[1]}": v for k, v in env.get_optimal_policy(agent).items()},
            optimal_path=[list(p) for p in agent.greedy_policy_path(env)],
            epsilon=agent.epsilon
        )

    # perform one step
    next_state, action, reward = agent.train_step(env, current_state)
    current_state = next_state
    
    is_terminal = env.is_terminal(next_state)
    if is_terminal:
        current_episode += 1
        episode_rewards.append(reward)
        current_state = env.start

    return StepResponse(
        status="Step executed",
        current_episode=current_episode,
        current_state=current_state,
        episode_reward=sum(episode_rewards) if episode_rewards else 0,
        episode_steps=len(episode_rewards),
        action_taken=action,
        reward_received=reward,
        is_terminal=is_terminal,
        episode_complete=is_terminal,
        training_complete=False,
        q_table=serialize_q_table(agent.q_table),
        policy={f"{k[0]},{k[1]}": v for k, v in env.get_optimal_policy(agent).items()},
        optimal_path=[list(p) for p in agent.greedy_policy_path(env)],
        epsilon=agent.epsilon
    )


@app.post("/train/episode")
async def training_episode():
    """
    Train the agent episode by episode.
    Waits for user command.
    """
    global agent, env, current_episode, episode_rewards, current_state, target_episodes, training_active
    
    if not agent or not env:
        return {"error": "Training not active. Call /train/start first"}
    
    reward, steps, final_state = agent.train_episode(env)
    episode_rewards.append(reward)
    current_episode += 1
    current_state = final_state
    
    training_complete = current_episode >= target_episodes
    if training_complete:
        training_active = False
        current_state = None  # No current state once done
    
    return StepResponse(
        status="Training complete" if training_complete else "Episode complete",
        current_episode=current_episode,
        current_state=current_state,
        episode_reward=sum(episode_rewards) if episode_rewards else 0,
        episode_steps=sum(len(episode_rewards) for _ in episode_rewards),  # adjust if needed
        episode_complete=True,
        training_complete=training_complete,
        q_table=serialize_q_table(agent.q_table),
        policy={f"{k[0]},{k[1]}": v for k, v in env.get_optimal_policy(agent).items()},
        optimal_path=[list(p) for p in agent.greedy_policy_path(env)],
        epsilon=agent.epsilon
    )



@app.post("/train/stop")
async def stop_training():
    """Stop training and reset state."""
    global training_active
    reset_training_state()
    return {"status": "Training stopped"}


@app.get("/train/status")
async def get_training_status():
    """Get current training status."""
    return {
        "training_active": training_active,
        "current_episode": current_episode,
        "target_episodes": target_episodes,
        "episode_rewards": episode_rewards,
        "current_state": current_state,
        "episode_reward": episode_reward,
        "episode_steps": episode_steps
    }


# Original batch training endpoint (kept for compatibility)
@app.post("/train/batch")
async def batch_training(params: TrainParams):
    """
    Train the agent instantly and shows the optimal path at the end.
    """
    global agent, env, episode_rewards, current_episode
    if env is None:
        return {"error": "Set the grid first via /grid"}

    agent = QAgent(alpha=params.alpha, gamma=params.gamma, epsilon=params.epsilon)
    rewards = agent.train_batch(env, params.episodes)
    episode_rewards = rewards
    current_episode = params.episodes

    return {
        "status": "Training complete",
        "episodes": params.episodes,
        "policy": {f"{k[0]},{k[1]}": v for k, v in env.get_optimal_policy(agent).items()},
        "optimal_path": [list(p) for p in agent.greedy_policy_path(env)],
        "q_table": serialize_q_table(agent.q_table),
        "rewards": rewards,
    }



@app.get("/status")
async def get_status():
    """
    Return the grid status as well as the Q scores.
    """
    if env is None:
        return {"error": "No grid set"}
    data = {
        "grid": get_grid_meta(),
        "state": current_state,
        "episode": current_episode,
        "rewards": episode_rewards,
        "training_active": training_active,
        "episode_reward": episode_reward,
        "episode_steps": episode_steps
    }
    if agent:
        data["q_table"] = serialize_q_table(agent.q_table)
    return data


@app.get("/policy")
async def get_policy():
    """
    Returns optimal and greedy policy.
    """
    if env is None or agent is None:
        return {"error": "Train the agent first"}
    policy = env.get_optimal_policy(agent)
    path = agent.greedy_policy_path(env)
    return {
        "policy": {f"{k[0]},{k[1]}": v for k, v in policy.items()},
        "optimal_path": [list(p) for p in path],
    }


@app.get("/qtable")
async def get_qtable():
    if agent is None:
        return {"error": "No agent found"}
    return {"q_table": serialize_q_table(agent.q_table)}


@app.get("/rewards")
async def get_rewards():
    return {"rewards": episode_rewards}


@app.get("/grid")
async def get_grid():
    if env is None:
        return {"error": "No grid set"}
    return {"grid": get_grid_meta()}

