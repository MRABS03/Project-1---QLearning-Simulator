from enum import Enum


class CellType(Enum):
    EMPTY = 'empty'
    REWARD = 'reward'
    WALL = 'wall'
    GOAL = 'goal'
    PENALTY = 'penalty'
    START = 'start'


class Cell:
    """
    This is the most fundamental unit of our playground.
    It has its distinct position.
    It also stores its type, which could be a wall, goal, or penalty.
    """
    def __init__(self, x: int, y: int, cell_type: CellType = CellType.EMPTY):
        self._x = x
        self._y = y
        self._type = cell_type

    @property
    def x(self):
        return self._x
    
    @property 
    def y(self):
        return self._y
    
    @property
    def type(self):
        return self._type
    
    @type.setter
    def type(self, new_type: CellType):
        if not isinstance(new_type, CellType):
            raise ValueError("Type must be a CellType enum")
        self._type = new_type


    def is_wall(self) -> bool: 
        """
        Check is the current cell is a wall or not?
        """
        return self.type == CellType.WALL

    def is_terminal(self) -> bool:
        """
        Check if the current state is a goal or penalty.
        """
        return self.type in [CellType.GOAL, CellType.PENALTY]


if __name__ == "__main__":
    cell = Cell(0, 0)
    if cell:
        print("Cell Generated Successfully!\n")