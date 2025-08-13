from .Cell import Cell
class GridWorld:
    def __init__(self, rows, cols, start, goal, penalties=[], walls=[]):
        self.rows = rows
        self.cols = cols
        self.grid = [[Cell(x, y) for y in range(cols)] for x in range(rows)]

        self.start = start
        self.goal = goal

        
        self.grid[start[0]][start[1]].type = 'start'
        self.grid[goal[0]][goal[1]].type = 'goal'
        for p in penalties:
            self.grid[p[0]][p[1]].type = 'penalty'
        for w in walls:
            self.grid[w[0]][w[1]].type = 'wall'

    def get_cell(self, state):
        x, y = state
        return self.grid[x][y]

    def get_next_state(self, state, action):
        x, y = state
        move = {
            'up': (-1, 0),
            'down': (1, 0),
            'left': (0, -1),
            'right': (0, 1)
        }
        dx, dy = move[action]
        new_x, new_y = x + dx, y + dy

       
        if 0 <= new_x < self.rows and 0 <= new_y < self.cols:
            cell = self.grid[new_x][new_y]
            if not cell.is_wall():
                return (new_x, new_y)

        
        return (x, y)

    def get_reward(self, state):
        cell = self.get_cell(state)
        if cell.type == 'goal':
            return 10
        elif cell.type == 'penalty':
            return -10
        elif cell.is_wall():
            return -3
        else:
            return -0.1  

    def is_terminal(self, state):
        return self.get_cell(state).is_terminal()


    def get_optimal_policy(self, agent):
        policy = {}
        for x in range(self.rows):
            for y in range(self.cols):
                state = (x, y)
                if not self.get_cell(state).is_wall():
                    policy[state] = max(agent.q_table[state], key=agent.q_table[state].get)
        return policy