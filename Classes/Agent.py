import random
from collections import defaultdict

class QAgent:
    def __init__(self, alpha=0.1, gamma=0.9, epsilon=0.3):
        self.alpha = alpha
        self.gamma = gamma
        self.epsilon = epsilon
        self.q_table = defaultdict(lambda: {
            'up': 0.0,
            'down': 0.0,
            'left': 0.0,
            'right': 0.0
        })

    def choose_action(self, state):
        if random.random() < self.epsilon:
            return random.choice(['up', 'down', 'left', 'right'])
        else:
            actions = self.q_table[state]
            return max(actions, key=actions.get)

    def update_q(self, s, a, r, s_next):
        max_future_q = max(self.q_table[s_next].values())
        current_q = self.q_table[s][a]
        td_target = r + self.gamma * max_future_q
        self.q_table[s][a] += self.alpha * (td_target - current_q)
