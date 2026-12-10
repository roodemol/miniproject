# Exam Navigator — application entry point (REQ-102).
# Starts the FastAPI app on port 8000; see the root Dockerfile for the container run.
import uvicorn

from src.app import app

HOST = "0.0.0.0"
PORT = 8000

if __name__ == "__main__":
    uvicorn.run(app, host=HOST, port=PORT)
