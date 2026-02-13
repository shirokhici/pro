# CanLite Proxy

A minimalist, high-performance web proxy built with Node.js and Ultraviolet.
Designed to be lightweight, fast, and distraction-free.

## Features

- **Ultraviolet Core**: Advanced web proxy technology for bypassing filters.
- **Minimalist UI**: Clean, white-themed, browser-like interface.
- **Lightweight**: No bloatware, ads, or tracking.
- **Fast**: Optimized for speed with minimal dependencies.

## Installation on Ubuntu 22.04 LTS

Follow these steps to set up and run the proxy on a fresh Ubuntu 22.04 LTS server.

### 1. Update System
Ensure your system packages are up to date:
```bash
sudo apt update && sudo apt upgrade -y
```

### 2. Install Node.js (v18 LTS)
CanLite requires Node.js v18 or higher. Install it using the NodeSource repository:

```bash
# Download and setup NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# Install Node.js
sudo apt install -y nodejs

# Verify installation
node -v
npm -v
```

### 3. Clone Repository
Clone the project to your server:

```bash
# Install git if not present
sudo apt install -y git

# Clone the repo
git clone https://github.com/yourusername/canlite-proxy.git

# Navigate to the directory
cd canlite-proxy
```

### 4. Install Dependencies
Install the required project dependencies:

```bash
npm install
```

### 5. Build Frontend
Compile the frontend assets for production:

```bash
npm run build
```

### 6. Run the Server

**For Testing/Development:**
```bash
npm start
```

**For Production (Using PM2):**
It is recommended to use a process manager like PM2 to keep the proxy running in the background.

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start the application
pm2 start index.js --name "canlite-proxy"

# Save PM2 list and configure startup script
pm2 save
pm2 startup
```

The proxy will now be running on port `9909`.

## Usage

Open your web browser and navigate to:
`http://<your-server-ip>:9909`

## Project Structure

- `index.js`: Main Node.js server entry point.
- `src/`: Frontend source code (React/Dreamland).
- `static/uv/`: Ultraviolet proxy scripts.
- `dist/`: Compiled frontend assets.

## License

AGPL-3.0
