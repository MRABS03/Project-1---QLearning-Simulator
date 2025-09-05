from Cell import Cell, CellType
from config import goal, penalty, reward, wall_penalty, step_cost

class GridWorld:
    """
        This is the main world where everything happens.
        It stores all the information related the world 
        i.e start, end, goal, penalty etc.
        
        It validates the move of agent, 
        rewards or penalise it accordingly.
        
        Return optimal path at the end. 
    """
    def __init__(self, rows, cols, start, goal, penalties=None, walls=None, rewards=None):
        """
        rows of the grid world
        columns of the grid world
        start point of the grid world (only 1)
        goal point of the grid word (only 1)
        penalties within the grid world
        walls within the grid world
        rewards within the grid world
        """
        if penalties is None:
            penalties = []
        if walls is None:
            walls = []
        if rewards is None:
            rewards = []

        self.rows = rows
        self.cols = cols
        self._grid = [[Cell(x, y) for y in range(cols)] for x in range(rows)]

        self.start = start
        self.goal = goal

        self._grid[start[0]][start[1]].type = CellType.START
        self._grid[goal[0]][goal[1]].type = CellType.GOAL
        for p in penalties:
            self._grid[p[0]][p[1]].type = CellType.PENALTY
        for w in walls:
            self._grid[w[0]][w[1]].type = CellType.WALL
        for r in rewards:
            self._grid[r[0]][r[1]].type = CellType.REWARD
        
    def _get_cell(self, state):
        """
        Retuns the cell of current state.
        """
        x, y = state
        return self._grid[x][y]

    # Validates if after the action,
    #  the agent is still within the boundaries or not.
    def get_next_state(self, state, action):
        """
        state -> current state
        action -> which way to move

        This function validates the move if it's permissible or not.
        """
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
            cell = self._grid[new_x][new_y]
            if not cell.is_wall():
                return (new_x, new_y)

        return (x, y)

    # Rewards or Penalty are given here to the agent.
    def get_reward(self, state):
        """
        state -> current state (Checked after the update)

        Returns the reward or penalty at that very state.
        """
        cell = self._get_cell(state)
        if cell.type == CellType.GOAL:
            return goal
        elif cell.type == CellType.PENALTY:
            return penalty
        elif cell.type == CellType.REWARD:
            return reward
        elif cell.is_wall():
            return wall_penalty
        else:
            return step_cost  

    # Terminal condition for the termination of the episode.
    # Terminal could be Goal or penalty.
    def is_terminal(self, state):
        """
        Check if current state is terminal i.e goal or penalty
        """
        return self._get_cell(state).is_terminal()

    # Shortest path from start to goal.
    def get_optimal_policy(self, agent):
        """
        Returns agent's optimal policy.
        """
        policy = {}
        for x in range(self.rows):
            for y in range(self.cols):
                state = (x, y)
                if not self._get_cell(state).is_wall():
                    policy[state] = max(agent.q_table[state],
                                         key=agent.q_table[state].get)
        return policy
    

if __name__ == "__main__":
    world = GridWorld(rows=3, cols=4, 
                      start=(0,0), goal=(2,3), 
                      penalties=[(1,3)], 
                      walls=[(1,1),(2,2)], 
                      rewards=[(2,2),(1,3)]
                      )
    if world:
        print("World generated with following parameters: \n" \
        f"Rows: {world.rows}\n"
        f"Columns: {world.cols}\n")