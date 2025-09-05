# Q-Learning GridWorld Simulator

A comprehensive web-based application for visualizing and understanding Q-Learning reinforcement learning algorithms through an interactive grid world environment.

## 🎯 Overview

This project provides an intuitive interface for experimenting with Q-Learning algorithms. Users can design custom grid worlds with obstacles, rewards, and penalties, then watch as an AI agent learns optimal navigation strategies through reinforcement learning.

### Key Features

- **Interactive Grid Design**: Create custom environments with walls, rewards, penalties, and goal states
- **Real-time Visualization**: Watch the agent learn in real-time with multiple visualization modes
- **Step-by-step Training**: Control training progression with step, episode, or batch training modes
- **Q-Value Analysis**: Visualize Q-values, policy directions, optimal paths, and reward heatmaps
- **Parameter Tuning**: Adjust learning rate (α), discount factor (γ), and exploration rate (ε)
- **Training Analytics**: Monitor episode rewards, steps, and convergence metrics

## 🏗️ Architecture

### Backend (Python/FastAPI)
- **FastAPI**: REST API for training control and state management
- **Q-Learning Implementation**: Custom agent with configurable hyperparameters
- **Grid Environment**: Flexible grid world with customizable cell types
- **Real-time Updates**: WebSocket-style polling for training status

### Frontend (React)
- **Interactive Grid**: Click-to-edit grid designer
- **Visualization Components**: Q-values, policy arrows, optimal paths, heatmaps
- **Training Controls**: Start/stop/step controls with speed adjustment
- **Status Dashboard**: Real-time training metrics and analytics

## 📦 Installation & Setup

### Prerequisites
- **Docker Desktop** (recommended) OR
- **Node.js 18+** and **Python 3.11+** for local development

### Option 1: Docker (Recommended)

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd P3_TehreemZubair_AbdullahBinSalman
   ```

2. **Switch Docker to Linux containers** (Windows users):
   - Right-click Docker Desktop icon → "Switch to Linux containers..."
   - Wait for Docker to restart

3. **Build the Docker image**:
   ```bash
   docker build -t gridworld-app .
   ```

4. **Run the container**:
   ```bash
   docker run -p 8000:8000 gridworld-app
   ```

5. **Access the application**:
   - Open your browser and navigate to `http://localhost:8000`

### Option 2: Local Development

#### Backend Setup
```bash
# Navigate to project root
cd P3_TehreemZubair_AbdullahBinSalman

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies (exclude pywin32 on Linux/Mac)
pip install -r requirements.txt

# Start the backend server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

## 🎮 Usage Guide

### 1. Grid Setup
- **Design Your Environment**: Use the grid setup panel to define dimensions
- **Place Elements**: Click cells to add start positions, goals, walls, rewards, or penalties
- **Edit Modes**: Switch between different cell types using the edit mode buttons
- **Apply Changes**: Click "Setup Grid" to initialize your environment

### 2. Training Configuration
- **Learning Rate (α)**: Controls how much new information overrides old (0.0 - 1.0)
- **Discount Factor (γ)**: Importance of future rewards vs immediate rewards (0.0 - 1.0)
- **Exploration Rate (ε)**: Balance between exploration and exploitation (0.0 - 1.0)
- **Episodes**: Number of training episodes to run

### 3. Training Modes
- **Step Training**: Execute one action at a time for detailed observation
- **Episode Training**: Complete full episodes with user control
- **Batch Training**: Run all episodes automatically
- **Auto-stepping**: Automatic progression with adjustable speed

### 4. Visualization Options
- **Q-Values**: Display learned state-action values
- **Policy**: Show optimal action directions with arrows
- **Optimal Path**: Highlight the best route from start to goal
- **Heatmap**: Color-coded representation of state values

## 🛠️ Docker Commands Reference

### Basic Operations
```bash
# Build the image
docker build -t gridworld-app .

# Run the container
docker run -p 8000:8000 gridworld-app

# Run with custom port mapping
docker run -p 3000:8000 gridworld-app

# Run in detached mode (background)
docker run -d -p 8000:8000 --name gridworld gridworld-app

# View running containers
docker ps

# Stop the container
docker stop gridworld

# Remove the container
docker rm gridworld
```

### Development & Debugging
```bash
# Build with no cache
docker build --no-cache -t gridworld-app .

# Run with volume mounting for development
docker run -p 8000:8000 -v $(pwd):/app gridworld-app

# Access container shell for debugging
docker exec -it gridworld /bin/bash

# View container logs
docker logs gridworld

# Follow logs in real-time
docker logs -f gridworld
```

### Cleanup Commands
```bash
# Remove the image
docker rmi gridworld-app

# Clean up unused containers and images
docker system prune

# Remove all stopped containers
docker container prune

# Remove all unused images
docker image prune -a
```

## 🏃‍♂️ Quick Start Example

1. **Start the application**:
   ```bash
   docker run -p 8000:8000 gridworld-app
   ```

2. **Create a simple grid**:
   - Set dimensions to 5x5
   - Place start at (0,0) and goal at (4,4)
   - Add some walls and penalties for complexity

3. **Configure training**:
   - Set learning rate to 0.1
   - Set episodes to 100
   - Leave other parameters as defaults

4. **Train the agent**:
   - Click "Start Training"
   - Use "Auto Step" for automatic progression
   - Watch the agent learn optimal navigation

5. **Analyze results**:
   - Enable Q-Values to see learned state values
   - Enable Policy to see action preferences
   - Enable Path to see the optimal route

## 📊 API Endpoints

The backend provides a RESTful API for programmatic access:

- `POST /grid` - Setup grid environment
- `POST /train/start` - Initialize training
- `POST /train/step` - Execute single training step
- `POST /train/episode` - Execute full episode
- `POST /train/stop` - Stop training
- `GET /train/status` - Get training status
- `GET /policy` - Get learned policy
- `GET /qtable` - Get Q-table values
- `GET /status` - Get overall system status

## 🧪 Experiments to Try

### Basic Experiments
1. **Simple Navigation**: 5x5 grid with direct path to goal
2. **Obstacle Course**: Add walls forcing detours
3. **Reward Shaping**: Place intermediate rewards to guide learning
4. **Penalty Zones**: Add negative rewards to create avoidance behavior

### Advanced Experiments
1. **Parameter Sensitivity**: Compare different α, γ, ε values
2. **Convergence Analysis**: Monitor how quickly optimal policy emerges
3. **Environment Complexity**: Test performance on larger grids
4. **Exploration vs Exploitation**: Experiment with ε-decay strategies

## 🔧 Troubleshooting

### Common Issues

**Docker Build Fails**:
- Ensure Docker is in Linux container mode (Windows users)
- Check that `pywin32` is commented out in requirements.txt for Linux builds
- Verify Docker Desktop is running

**Frontend Not Loading**:
- Confirm container is running: `docker ps`
- Check port mapping is correct: `-p 8000:8000`
- Try accessing `http://localhost:8000/status` directly

**Training Not Starting**:
- Ensure grid is setup before training
- Check browser console for JavaScript errors
- Verify backend API is accessible

**Performance Issues**:
- Reduce step speed for better visualization
- Use smaller grid sizes for faster training
- Consider batch training for large episode counts

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit with clear messages: `git commit -m "Add feature description"`
5. Push to your fork: `git push origin feature-name`
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- **Tehreem Zubair**
- **Abdullah Bin Salman**

## 🙏 Acknowledgments

- Built with FastAPI and React
- Inspired by classic reinforcement learning environments
- Uses modern web technologies for interactive learning

---

*For questions or support, please open an issue in the repository.*