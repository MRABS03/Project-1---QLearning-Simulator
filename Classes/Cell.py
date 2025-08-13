class Cell:
    """
        This is the most fundamental unit of our playground,
        It have it's distinct position 
        It also stores it's type which could either be a wall , a goal or a penalty. 
    """
    def __init__(self, x, y, cell_type='empty'):
        self.x = x
        self.y = y
        self.type = cell_type  # 'empty', 'wall', 'goal', 'penalty'
    
    def is_wall(self):
        return self.type == 'wall'

    def is_terminal(self):
        return self.type in ['goal', 'penalty']


