
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import uuid
from datetime import datetime

app = FastAPI(title="PixelPantry")

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# --- Data Models ---
class Item(BaseModel):
    id: str = None
    name: str 
    quantity: str
    expiry_date: str
    category: str

# --- In-Memory Database ---
items_db: List[Item] = []

# --- Helper Functions ---
def suggest_recipes(inventory: List[Item]):
    # Very simple keyword matching logic for demo purposes
    inventory_names = [item.name.lower() for item in inventory]
    
    recipes = [
        {"name": "French Toast", "ingredients": ["bread", "milk", "eggs"]},
        {"name": "Omelette", "ingredients": ["eggs", "cheese", "vegetables"]},
        {"name": "Pasta Carbonara", "ingredients": ["pasta", "eggs", "bacon", "cheese"]},
        {"name": "Fruit Salad", "ingredients": ["apple", "banana", "orange", "yogurt"]},
        {"name": "Grilled Cheese", "ingredients": ["bread", "cheese", "butter"]},
        {"name": "Vegetable Stir Fry", "ingredients": ["vegetables", "rice", "soy sauce"]},
    ]
    
    suggestions = []
    
    for recipe in recipes:
        match_count = 0
        for ingredient in recipe["ingredients"]:
            if any(ingredient in item for item in inventory_names):
                match_count += 1
        
        # Suggest if we have at least 50% of ingredients
        if match_count >= len(recipe["ingredients"]) / 2:
            suggestions.append(recipe)
            
    return suggestions

# --- Routes ---

@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/api/items", response_model=List[Item])
async def get_items():
    return items_db

@app.post("/api/items", response_model=Item)
async def create_item(item: Item):
    item.id = str(uuid.uuid4())
    # Basic validation could go here
    items_db.append(item)
    return item

@app.delete("/api/items/{item_id}")
async def delete_item(item_id: str):
    global items_db
    items_db = [item for item in items_db if item.id != item_id]
    return {"message": "Item deleted"}

@app.get("/api/recipes")
async def get_recipes():
    return suggest_recipes(items_db)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
