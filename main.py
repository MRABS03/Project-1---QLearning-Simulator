
import Classes.GridWorld as grid
import Classes.Agent as agent

def train_agent(env, agent, episodes=50):
    for episode in range(episodes):
        print(episode)
        state = env.start

        while not env.is_terminal(state):
            action = agent.choose_action(state)
            next_state = env.get_next_state(state, action)
            reward = env.get_reward(next_state)

            agent.update_q(state, action, reward, next_state)
            print(f"Current State : {state}, Action: {action}, Reward: {reward}, Next State: {next_state}")
            state = next_state  
if __name__ == "__main__":
    our_env = grid.GridWorld(3,4,(0,0),(2,3),[(1,3),],[(1,1),(2,2),])
    our_agent = agent.QAgent()
    train_agent(our_env,our_agent)
    print(our_env.get_optimal_policy(our_agent))