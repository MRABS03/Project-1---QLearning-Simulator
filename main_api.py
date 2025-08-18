from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from Classes.GridWorld import GridWorld
from Classes.Agent import QAgent

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Globals to keep state across API calls
env = None
agent = None
episode_rewards = []
current_state = None
current_episode = 0
step_q_table = {}

class GridSetup(BaseModel):
    rows: int
    cols: int
    start: tuple
    goal: tuple
    walls: list[tuple]
    penalties: list[tuple]

@app.post("/grid")
def set_grid(data: GridSetup):
    global env
    env = GridWorld(
        data.rows, data.cols,
        start=data.start,
        goal=data.goal,
        penalties=data.penalties,
        walls=data.walls
    )
    return {"status": "Grid setup complete"}


@app.post("/train")
def train(alpha: float = 0.1, gamma: float = 0.9, epsilon: float = 0.3, episodes: int = 50):
    global agent, env, episode_rewards, current_state, current_episode, step_q_table

    agent = QAgent(alpha=alpha, gamma=gamma, epsilon=epsilon)
    episode_rewards = []

    for ep in range(episodes):
        current_episode = ep
        state = env.start
        current_state = state
        total_reward = 0

        while not env.is_terminal(state):
            action = agent.choose_action(state)
            next_state = env.get_next_state(state, action)
            reward = env.get_reward(next_state)

            agent.update_q(state, action, reward, next_state)

            current_state = next_state
            step_q_table = dict(agent.q_table)  

            state = next_state
            total_reward += reward

        episode_rewards.append(total_reward)

    return {"status": "Training complete"}

@app.get("/status")
def get_status():
    return {
        "state": current_state,
        "episode": current_episode,
        "q_table": step_q_table,
    }


@app.get("/policy")
def get_policy():
    global env, agent
    if agent:
        return env.get_optimal_policy(agent)
    return {"error": "Train the agent first"}


@app.get("/qtable")
def get_qtable():
    global agent
    if agent:
        return agent.q_table  
    return {"error": "No agent found"}

@app.get("/rewards")
def get_rewards():
    global episode_rewards
    return {"rewards": episode_rewards}
