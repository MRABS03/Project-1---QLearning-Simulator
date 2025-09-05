import random
from collections import defaultdict
from config import (
    default_alpha, default_gamma, 
    default_epsilon, default_decay_rate, 
    default_up, default_down, 
    default_left, default_right, 
    default_minimum_epsilon
)


class QAgent:
    """
    This entity slides through the playground learning the 
    optimal way to reach the goal. It learns by its own steps and updates 
    the Q-values accordingly.
    """
    def __init__(
        self, 
        alpha=default_alpha, 
        gamma=default_gamma, 
        epsilon=default_epsilon, 
        decay_rate=default_decay_rate
    ):
        
        """
        alpha(Learning rate), Discount Factor(Discount factor for future rewards)
        epsilon(Exploration constant), Decay Rate(Updates epsilon)
        """
        self._alpha = alpha  
        self._gamma = gamma  
        self._epsilon = epsilon  
        self._decay_rate = decay_rate  

        # Dictionary of dictionaries storing Q-values for each action in each state.
        self.q_table = defaultdict(lambda: {
            'up': default_up,
            'down': default_down,
            'left': default_left,
            'right': default_right
        })

    @property
    def alpha(self):
        return self._alpha

    @alpha.setter
    def alpha(self, value):
        if not (0 <= value <= 1):
            raise ValueError("Alpha (learning rate) must be between 0 and 1")
        self._alpha = value

    @property 
    def gamma(self):
        return self._gamma

    @gamma.setter
    def gamma(self, value):
        if not (0 <= value <= 1):
            raise ValueError("Gamma (discount factor) must be between 0 and 1")
        self._gamma = value

    @property
    def epsilon(self):
        return self._epsilon

    @epsilon.setter
    def epsilon(self, value):
        if not (0 <= value <= 1):
            raise ValueError("Epsilon (exploration rate) must be between 0 and 1")
        self._epsilon = value

    @property
    def decay_rate(self):
        return self._decay_rate

    

    # Action is chosen based on epsilon-greedy policy.
    def choose_action(self, state):
        
        """
        state (current state the agent is in)
        """
        
        if random.random() < self.epsilon:
            return random.choice(['up', 'down', 'left', 'right'])
        else:
            actions = self.q_table[state]
            return max(actions, key=actions.get)

    # Q-learning update formula.
    def _update_q(self, s, a, r, s_next):

        """
        s -> state
        a -> action
        r -> reward
        s_next -> next state
        """

        max_future_q = max(self.q_table[s_next].values())
        current_q = self.q_table[s][a]
        td_target = r + self.gamma * max_future_q
        self.q_table[s][a] += self.alpha * (td_target - current_q)
    
    # Update epsilon to decrease exploration over time.
    def _update_epsilon(self):

        """
        updates the epsilon(exploration constant)
        """

        after_decay = self.epsilon * self.decay_rate
        if after_decay > default_minimum_epsilon:
            self.epsilon = after_decay


    def greedy_policy_path(self, env, max_steps: int = 500):


        """
        env -> environment,
        """

        path = []
        state = env.start
        visited = set()
        for _ in range(max_steps):
            path.append(state)
            if env.is_terminal(state):
                break
            if (state, len(path)) in visited:  # loop guard
                break
            visited.add((state, len(path)))

            actions = self.q_table[state]
            best_action = max(actions, key=actions.get)
            state = env.get_next_state(state, best_action)
        return path



    def train_step(self, env, state):
        """Perform one step in the environment."""
        action = self.choose_action(state)
        next_state = env.get_next_state(state, action)
        reward = env.get_reward(next_state)
        self._update_q(state, action, reward, next_state)
        return next_state, action, reward

    def train_episode(self, env, max_steps=1000):
        """Run a full episode until terminal state or step limit."""
        state = env.start
        total_reward, steps = 0, 0

        while not env.is_terminal(state) and steps < max_steps:
            state, action, reward = self.train_step(env, state)
            total_reward += reward
            steps += 1

        self._update_epsilon()
        return total_reward, steps, state

    def train_batch(self, env, episodes, max_steps=1000):
        """Run multiple episodes, return rewards list."""
        rewards = []
        for _ in range(episodes):
            total_reward, steps, final_state = self.train_episode(env, max_steps)
            rewards.append(total_reward)
        return rewards


if __name__ == "__main__":
    agent = QAgent()
    if agent:
        print("Agent Generated Successfully!\n")