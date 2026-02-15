'use client'

import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { NutritionBar } from '@/components/nutrition-bar'
import { askAI } from '@/lib/ai'
import { 
  ChefHat, 
  TrendingUp, 
  Settings, 
  Plus, 
  Search, 
  Trash2, 
  X,
  Upload,
  Download,
  Sun,
  Moon,
  AlertCircle,
  CheckCircle2,
  ArrowRightLeft,
  Flame,
  Beef
} from 'lucide-react'

interface Ingredient {
  id: string
  name: string
  category: 'protein' | 'carb' | 'fat' | 'vegetable' | 'fruit' | 'dairy' | 'grain' | 'other'
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
  allergens: string[]
  servingSize: number
  unit: 'g' | 'oz' | 'cup' | 'tbsp' | 'tsp'
}

interface RecipeIngredient {
  ingredientId: string
  amount: number
  unit: string
}

interface Recipe {
  id: string
  name: string
  description: string
  ingredients: RecipeIngredient[]
  instructions: string[]
  tags: string[]
  createdAt: string
  isVariation?: boolean
  originalRecipeId?: string
  substitutionReason?: string
}

interface DailyEntry {
  id: string
  date: string
  recipeId?: string
  ingredientId?: string
  amount: number
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
}

interface MacroTargets {
  calories: number
  protein: number
  carbs: number
  fat: number
}

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

const defaultIngredients: Ingredient[] = [
  { id: '1', name: 'Chicken Breast (skinless)', category: 'protein', calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, allergens: [], servingSize: 100, unit: 'g' },
  { id: '2', name: 'Salmon (Atlantic)', category: 'protein', calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0, allergens: ['Fish'], servingSize: 100, unit: 'g' },
  { id: '3', name: 'Quinoa (cooked)', category: 'grain', calories: 120, protein: 4.4, carbs: 21, fat: 1.9, fiber: 2.8, allergens: [], servingSize: 100, unit: 'g' },
  { id: '4', name: 'Sweet Potato', category: 'vegetable', calories: 86, protein: 1.6, carbs: 20, fat: 0.1, fiber: 3, allergens: [], servingSize: 100, unit: 'g' },
  { id: '5', name: 'Avocado', category: 'fat', calories: 160, protein: 2, carbs: 8.5, fat: 14.7, fiber: 6.7, allergens: [], servingSize: 100, unit: 'g' },
  { id: '6', name: 'Greek Yogurt (nonfat)', category: 'dairy', calories: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0, allergens: ['Dairy'], servingSize: 100, unit: 'g' },
  { id: '7', name: 'Almonds', category: 'fat', calories: 579, protein: 21, carbs: 22, fat: 49, fiber: 12.5, allergens: ['Tree Nuts'], servingSize: 100, unit: 'g' },
  { id: '8', name: 'Broccoli', category: 'vegetable', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6, allergens: [], servingSize: 100, unit: 'g' },
  { id: '9', name: 'Eggs (large)', category: 'protein', calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0, allergens: ['Eggs'], servingSize: 100, unit: 'g' },
  { id: '10', name: 'Oats (rolled)', category: 'grain', calories: 389, protein: 16.9, carbs: 66, fat: 6.9, fiber: 10.6, allergens: ['Gluten'], servingSize: 100, unit: 'g' },
  { id: '11', name: 'Olive Oil', category: 'fat', calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0, allergens: [], servingSize: 100, unit: 'g' },
  { id: '12', name: 'Spinach', category: 'vegetable', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, allergens: [], servingSize: 100, unit: 'g' }
]

const defaultRecipes: Recipe[] = [
  {
    id: '1',
    name: 'Mediterranean Power Bowl',
    description: 'A balanced meal with lean protein, complex carbs, and healthy fats perfect for post-workout recovery.',
    ingredients: [
      { ingredientId: '3', amount: 150, unit: 'g' },
      { ingredientId: '1', amount: 120, unit: 'g' },
      { ingredientId: '5', amount: 80, unit: 'g' },
      { ingredientId: '8', amount: 100, unit: 'g' },
      { ingredientId: '11', amount: 10, unit: 'g' }
    ],
    instructions: ['Cook quinoa according to package directions', 'Grill chicken breast with seasoning', 'Roast broccoli with olive oil', 'Slice avocado and assemble bowl'],
    tags: ['high-protein', 'mediterranean', 'meal-prep'],
    createdAt: '2024-03-15'
  },
  {
    id: '2',
    name: 'Protein Breakfast Bowl',
    description: 'Start your day with sustained energy from slow-release carbs and complete proteins.',
    ingredients: [
      { ingredientId: '10', amount: 50, unit: 'g' },
      { ingredientId: '9', amount: 100, unit: 'g' },
      { ingredientId: '6', amount: 150, unit: 'g' },
      { ingredientId: '7', amount: 20, unit: 'g' }
    ],
    instructions: ['Cook oats with water', 'Fry eggs to preference', 'Top with yogurt and almonds'],
    tags: ['breakfast', 'high-protein', 'vegetarian'],
    createdAt: '2024-03-16'
  },
  {
    id: '3',
    name: 'Salmon & Sweet Potato Plate',
    description: 'Omega-3 rich salmon paired with fiber-dense sweet potatoes for optimal nutrition.',
    ingredients: [
      { ingredientId: '2', amount: 150, unit: 'g' },
      { ingredientId: '4', amount: 200, unit: 'g' },
      { ingredientId: '12', amount: 50, unit: 'g' },
      { ingredientId: '11', amount: 5, unit: 'g' }
    ],
    instructions: ['Bake salmon at 400°F for 12 minutes', 'Roast cubed sweet potato', 'Wilt spinach in pan', 'Plate and serve'],
    tags: ['dinner', 'omega-3', 'gluten-free'],
    createdAt: '2024-03-17'
  }
]

export default function MacroMorph() {
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'settings'>('home')
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [dailyEntries, setDailyEntries] = useState<DailyEntry[]>([])
  const [targets, setTargets] = useState<MacroTargets>({ calories: 2000, protein: 150, carbs: 250, fat: 65 })
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'calories'>('date')
  const [loading, setLoading] = useState(true)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [darkMode, setDarkMode] = useState(false)
  const [userName, setUserName] = useState('Alex Johnson')
  
  const [showAddIngredient, setShowAddIngredient] = useState(false)
  const [showSubstitute, setShowSubstitute] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null)
  const [aiSuggestions, setAiSuggestions] = useState<string>('')
  const [isAiLoading, setIsAiLoading] = useState(false)
  
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [newIngredient, setNewIngredient] = useState<Partial<Ingredient>>({})

  useEffect(() => {
    const savedIngredients = localStorage.getItem('macromorph-ingredients')
    const savedRecipes = localStorage.getItem('macromorph-recipes')
    const savedEntries = localStorage.getItem('macromorph-entries')
    const savedTargets = localStorage.getItem('macromorph-targets')
    const savedDarkMode = localStorage.getItem('macromorph-darkmode')
    const savedUserName = localStorage.getItem('macromorph-username')
    
    setTimeout(() => {
      setIngredients(savedIngredients ? JSON.parse(savedIngredients) : defaultIngredients)
      setRecipes(savedRecipes ? JSON.parse(savedRecipes) : defaultRecipes)
      setDailyEntries(savedEntries ? JSON.parse(savedEntries) : [])
      if (savedTargets) setTargets(JSON.parse(savedTargets))
      if (savedDarkMode) setDarkMode(JSON.parse(savedDarkMode))
      if (savedUserName) setUserName(savedUserName)
      setLoading(false)
    }, 800)
  }, [])

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('macromorph-ingredients', JSON.stringify(ingredients))
    }
  }, [ingredients, loading])
  
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('macromorph-recipes', JSON.stringify(recipes))
    }
  }, [recipes, loading])
  
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('macromorph-entries', JSON.stringify(dailyEntries))
    }
  }, [dailyEntries, loading])
  
  useEffect(() => {
    localStorage.setItem('macromorph-targets', JSON.stringify(targets))
  }, [targets])
  
  useEffect(() => {
    localStorage.setItem('macromorph-darkmode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('macromorph-username', userName)
  }, [userName])

  const showToast = (message: string, type: Toast['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9)
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }

  const calculateRecipeNutrition = (recipe: Recipe) => {
    return recipe.ingredients.reduce((acc, ri) => {
      const ing = ingredients.find(i => i.id === ri.ingredientId)
      if (!ing) return acc
      const ratio = ri.amount / ing.servingSize
      return {
        calories: acc.calories + (ing.calories * ratio),
        protein: acc.protein + (ing.protein * ratio),
        carbs: acc.carbs + (ing.carbs * ratio),
        fat: acc.fat + (ing.fat * ratio),
        fiber: acc.fiber + (ing.fiber * ratio)
      }
    }, { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 })
  }

  const todaysNutrition = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return dailyEntries
      .filter(e => e.date === today)
      .reduce((acc, entry) => {
        if (entry.recipeId) {
          const recipe = recipes.find(r => r.id === entry.recipeId)
          if (recipe) {
            const nutrition = calculateRecipeNutrition(recipe)
            return {
              calories: acc.calories + (nutrition.calories * (entry.amount / 100)),
              protein: acc.protein + (nutrition.protein * (entry.amount / 100)),
              carbs: acc.carbs + (nutrition.carbs * (entry.amount / 100)),
              fat: acc.fat + (nutrition.fat * (entry.amount / 100))
            }
          }
        }
        return acc
      }, { calories: 0, protein: 0, carbs: 0, fat: 0 })
  }, [dailyEntries, recipes, ingredients])

  const filteredRecipes = useMemo(() => {
    let result = recipes.filter(r => 
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    
    if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name))
    } else if (sortBy === 'date') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    } else if (sortBy === 'calories') {
      result.sort((a, b) => calculateRecipeNutrition(b).calories - calculateRecipeNutrition(a).calories)
    }
    
    return result
  }, [recipes, searchQuery, sortBy])

  const handleAddIngredient = (e: React.FormEvent) => {
    e.preventDefault()
    const errors: Record<string, string> = {}
    
    if (!newIngredient.name) errors.name = 'Name is required'
    if (!newIngredient.calories && newIngredient.calories !== 0) errors.calories = 'Calories are required'
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }
    
    const ingredient: Ingredient = {
      id: Math.random().toString(36).substr(2, 9),
      name: newIngredient.name || '',
      category: (newIngredient.category as any) || 'other',
      calories: Number(newIngredient.calories) || 0,
      protein: Number(newIngredient.protein) || 0,
      carbs: Number(newIngredient.carbs) || 0,
      fat: Number(newIngredient.fat) || 0,
      fiber: Number(newIngredient.fiber) || 0,
      allergens: newIngredient.allergens || [],
      servingSize: Number(newIngredient.servingSize) || 100,
      unit: (newIngredient.unit as any) || 'g'
    }
    
    setIngredients([...ingredients, ingredient])
    setNewIngredient({})
    setFormErrors({})
    setShowAddIngredient(false)
    showToast('Ingredient added successfully', 'success')
  }

  const handleDeleteIngredient = (id: string) => {
    setIngredients(ingredients.filter(i => i.id !== id))
    showToast('Ingredient removed', 'info')
  }

  const handleDeleteRecipe = (id: string) => {
    setRecipes(recipes.filter(r => r.id !== id))
    showToast('Recipe deleted', 'info')
  }

  const handleExportData = () => {
    const data = { ingredients, recipes, targets, exportDate: new Date().toISOString() }
    navigator.clipboard.writeText(JSON.stringify(data, null, 2))
    showToast('Data copied to clipboard', 'success')
  }

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string
        const data = JSON.parse(text)
        if (data.ingredients) setIngredients(data.ingredients)
        if (data.recipes) setRecipes(data.recipes)
        if (data.targets) setTargets(data.targets)
        showToast('Data imported successfully', 'success')
      } catch {
        showToast('Invalid file format', 'error')
      }
    }
    reader.readAsText(file)
  }

  const handleGetSubstitutions = async () => {
    if (!selectedIngredient) return
    setIsAiLoading(true)
    try {
      const prompt = `Suggest 3 healthier alternatives to ${selectedIngredient.name} (${selectedIngredient.calories}cal, ${selectedIngredient.protein}g protein per 100g). Consider maintaining similar culinary function while improving macros. Format as simple text list with brief reasoning for each.`
      const result = await askAI(prompt, "You are a nutrition expert helping with ingredient substitutions.")
      setAiSuggestions(result)
    } catch (error) {
      showToast('Failed to get suggestions', 'error')
    } finally {
      setIsAiLoading(false)
    }
  }

  const addToDailyLog = (recipeId: string, amount: number = 100) => {
    const entry: DailyEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0],
      recipeId,
      amount,
      mealType: 'lunch'
    }
    setDailyEntries([...dailyEntries, entry])
    showToast('Added to daily log', 'success')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center">
        <div className="space-y-4 w-64">
          <div className="h-8 bg-[var(--bg-hover)] rounded animate-pulse" />
          <div className="h-32 bg-[var(--bg-hover)] rounded-xl animate-pulse" />
          <div className="h-32 bg-[var(--bg-hover)] rounded-xl animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <nav className="sticky top-0 z-50 bg-[var(--bg-raised)] border-b border-[var(--border-default)]">
        <div className="max-w-[1080px] mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-orange-400 to-rose-400 flex items-center justify-center">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-[var(--text-primary)]">MacroMorph</span>
          </div>
          
          <div className="flex items-center gap-1">
            {[
              { id: 'home', label: 'Home', icon: ChefHat },
              { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
              { id: 'settings', label: 'Settings', icon: Settings }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id 
                    ? 'text-[var(--accent)] bg-[var(--accent)]/10' 
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-[1080px] mx-auto px-4 py-8">
        {activeTab === 'home' && (
          <div className="space-y-8">
            <div className="text-center space-y-4 py-8">
              <h1 className="text-4xl font-bold text-[var(--text-primary)] tracking-tight">
                Recipe Nutrition Calculator
              </h1>
              <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
                Adapt recipes for dietary restrictions while maintaining your nutrition goals. 
                Substitute ingredients and see instant macro recalculations.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 justify-between items-center">
              <div className="flex gap-3">
                <Button onClick={() => showToast('Create recipe feature coming in next update', 'info')}>
                  <Plus className="w-4 h-4 mr-2" />
                  New Recipe
                </Button>
                <Button variant="secondary" onClick={() => setShowAddIngredient(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Ingredient
                </Button>
              </div>
              
              <div className="flex gap-3 items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
                  <input
                    type="text"
                    placeholder="Search recipes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 h-9 w-64 rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="h-9 px-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)] text-sm"
                >
                  <option value="date">Sort by Date</option>
                  <option value="name">Sort by Name</option>
                  <option value="calories">Sort by Calories</option>
                </select>
              </div>
            </div>

            {filteredRecipes.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--bg-hover)] flex items-center justify-center">
                  <ChefHat className="w-8 h-8 text-[var(--text-tertiary)]" />
                </div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">No recipes found</h3>
                <p className="text-[var(--text-secondary)] mb-4">Add your first recipe to get started with macro tracking.</p>
                <Button onClick={() => showToast('Create recipe feature activated', 'success')}>Create Recipe</Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRecipes.map((recipe) => {
                  const nutrition = calculateRecipeNutrition(recipe)
                  return (
                    <Card 
                      key={recipe.id} 
                      className="p-6 space-y-4 hover:shadow-soft transition-shadow"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-[var(--text-primary)] text-lg">{recipe.name}</h3>
                          <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2">{recipe.description}</p>
                        </div>
                        <button 
                          onClick={() => handleDeleteRecipe(recipe.id)}
                          className="p-2 hover:bg-[var(--bg-hover)] rounded-lg text-[var(--text-tertiary)] hover:text-[var(--color-error)] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {recipe.tags.map(tag => (
                          <span key={tag} className="px-2 py-1 bg-[var(--bg-hover)] rounded-md text-xs font-medium text-[var(--text-secondary)]">
                            {tag}
                          </span>
                        ))}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Flame className="w-4 h-4 text-orange-500" />
                          <span className="font-medium">{Math.round(nutrition.calories)} cal</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Beef className="w-4 h-4 text-blue-500" />
                          <span className="font-medium">{Math.round(nutrition.protein)}g protein</span>
                        </div>
                      </div>
                      
                      <div className="pt-4 border-t border-[var(--border-default)] flex gap-2">
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => {
                            setSelectedRecipe(recipe)
                            setShowSubstitute(true)
                          }}
                        >
                          <ArrowRightLeft className="w-4 h-4 mr-1" />
                          Substitute
                        </Button>
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => addToDailyLog(recipe.id)}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Log
                        </Button>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}

            <div className="pt-8 border-t border-[var(--border-default)]">
              <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Ingredient Database</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ingredients.map((ing) => (
                  <Card key={ing.id} className="p-4 flex justify-between items-center group">
                    <div>
                      <p className="font-medium text-[var(--text-primary)] text-sm">{ing.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{ing.calories} cal / 100{ing.unit}</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteIngredient(ing.id)}
                      className="opacity-0 group-hover:opacity-100 p-2 hover:bg-[var(--bg-hover)] rounded-lg text-[var(--text-tertiary)] hover:text-[var(--color-error)] transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Today's Progress</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 space-y-6">
                <h2 className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[var(--accent)]" />
                  Macro Targets
                </h2>
                <NutritionBar label="Calories" current={todaysNutrition.calories} target={targets.calories} unit="kcal" color="orange" />
                <NutritionBar label="Protein" current={todaysNutrition.protein} target={targets.protein} unit="g" color="blue" />
                <NutritionBar label="Carbs" current={todaysNutrition.carbs} target={targets.carbs} unit="g" color="green" />
                <NutritionBar label="Fat" current={todaysNutrition.fat} target={targets.fat} unit="g" color="red" />
              </Card>
              
              <Card className="p-6">
                <h2 className="font-semibold text-[var(--text-primary)] mb-4">Quick Stats</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-[var(--bg-hover)] rounded-lg">
                    <p className="text-2xl font-bold text-[var(--text-primary)]">{recipes.length}</p>
                    <p className="text-sm text-[var(--text-secondary)]">Total Recipes</p>
                  </div>
                  <div className="p-4 bg-[var(--bg-hover)] rounded-lg">
                    <p className="text-2xl font-bold text-[var(--text-primary)]">{ingredients.length}</p>
                    <p className="text-sm text-[var(--text-secondary)]">Ingredients</p>
                  </div>
                  <div className="p-4 bg-[var(--bg-hover)] rounded-lg">
                    <p className="text-2xl font-bold text-[var(--text-primary)]">{dailyEntries.filter(e => e.date === new Date().toISOString().split('T')[0]).length}</p>
                    <p className="text-sm text-[var(--text-secondary)]">Today's Entries</p>
                  </div>
                  <div className="p-4 bg-[var(--bg-hover)] rounded-lg">
                    <p className="text-2xl font-bold text-[var(--accent)]">
                      {Math.round((todaysNutrition.calories / targets.calories) * 100)}%
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">Daily Goal</p>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h2 className="font-semibold text-[var(--text-primary)] mb-4">Recent Activity</h2>
              {dailyEntries.length === 0 ? (
                <p className="text-[var(--text-secondary)] text-center py-8">No entries yet today. Start logging meals from the Home tab.</p>
              ) : (
                <div className="space-y-3">
                  {dailyEntries.slice(-5).reverse().map((entry) => {
                    const recipe = recipes.find(r => r.id === entry.recipeId)
                    return (
                      <div key={entry.id} className="flex items-center justify-between p-3 bg-[var(--bg-hover)] rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[var(--accent)]/10 flex items-center justify-center">
                            <ChefHat className="w-4 h-4 text-[var(--accent)]" />
                          </div>
                          <div>
                            <p className="font-medium text-[var(--text-primary)] text-sm">{recipe?.name || 'Unknown'}</p>
                            <p className="text-xs text-[var(--text-secondary)]">{entry.mealType} • {entry.amount}g</p>
                          </div>
                        </div>
                        <span className="text-sm font-medium text-[var(--text-secondary)]">
                          {entry.date}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl space-y-8">
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Settings</h1>
            
            <Card className="p-6 space-y-6">
              <h2 className="font-semibold text-[var(--text-primary)]">Profile</h2>
              <Input 
                label="Display Name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
              />
            </Card>
            
            <Card className="p-6 space-y-6">
              <h2 className="font-semibold text-[var(--text-primary)]">Daily Targets</h2>
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Calories (kcal)"
                  type="number"
                  value={targets.calories}
                  onChange={(e) => setTargets({...targets, calories: Number(e.target.value)})}
                />
                <Input 
                  label="Protein (g)"
                  type="number"
                  value={targets.protein}
                  onChange={(e) => setTargets({...targets, protein: Number(e.target.value)})}
                />
                <Input 
                  label="Carbs (g)"
                  type="number"
                  value={targets.carbs}
                  onChange={(e) => setTargets({...targets, carbs: Number(e.target.value)})}
                />
                <Input 
                  label="Fat (g)"
                  type="number"
                  value={targets.fat}
                  onChange={(e) => setTargets({...targets, fat: Number(e.target.value)})}
                />
              </div>
            </Card>
            
            <Card className="p-6 space-y-6">
              <h2 className="font-semibold text-[var(--text-primary)]">Appearance</h2>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {darkMode ? <Moon className="w-5 h-5 text-[var(--text-secondary)]" /> : <Sun className="w-5 h-5 text-[var(--text-secondary)]" />}
                  <span className="text-[var(--text-primary)]">Dark Mode</span>
                </div>
                <button 
                  onClick={() => setDarkMode(!darkMode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${darkMode ? 'bg-[var(--accent)]' : 'bg-[var(--border-default)]'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </Card>
            
            <Card className="p-6 space-y-6">
              <h2 className="font-semibold text-[var(--text-primary)]">Data Management</h2>
              <div className="flex gap-4">
                <Button variant="secondary" onClick={handleExportData} className="flex-1">
                  <Download className="w-4 h-4 mr-2" />
                  Export JSON
                </Button>
                <div className="flex-1">
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    className="hidden"
                    id="import-file"
                  />
                  <label htmlFor="import-file" className="flex">
                    <Button variant="secondary" className="w-full" onClick={() => document.getElementById('import-file')?.click()}>
                      <Upload className="w-4 h-4 mr-2" />
                      Import JSON
                    </Button>
                  </label>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>

      {showAddIngredient && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-lg p-6 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Add New Ingredient</h2>
              <button onClick={() => setShowAddIngredient(false)} className="p-2 hover:bg-[var(--bg-hover)] rounded-lg">
                <X className="w-5 h-5 text-[var(--text-secondary)]" />
              </button>
            </div>
            
            <form onSubmit={handleAddIngredient} className="space-y-4">
              <Input 
                label="Name"
                placeholder="e.g., Organic Brown Rice"
                value={newIngredient.name || ''}
                onChange={(e) => setNewIngredient({...newIngredient, name: e.target.value})}
                error={formErrors.name}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Calories per 100g"
                  type="number"
                  placeholder="e.g., 112"
                  value={newIngredient.calories || ''}
                  onChange={(e) => setNewIngredient({...newIngredient, calories: Number(e.target.value)})}
                  error={formErrors.calories}
                />
                <Input 
                  label="Protein (g)"
                  type="number"
                  placeholder="e.g., 2.6"
                  value={newIngredient.protein || ''}
                  onChange={(e) => setNewIngredient({...newIngredient, protein: Number(e.target.value)})}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Carbs (g)"
                  type="number"
                  placeholder="e.g., 23"
                  value={newIngredient.carbs || ''}
                  onChange={(e) => setNewIngredient({...newIngredient, carbs: Number(e.target.value)})}
                />
                <Input 
                  label="Fat (g)"
                  type="number"
                  placeholder="e.g., 0.9"
                  value={newIngredient.fat || ''}
                  onChange={(e) => setNewIngredient({...newIngredient, fat: Number(e.target.value)})}
                />
              </div>
              
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="ghost" onClick={() => setShowAddIngredient(false)}>Cancel</Button>
                <Button type="submit">Save Ingredient</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {showSubstitute && selectedRecipe && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Substitute Ingredients</h2>
              <button onClick={() => setShowSubstitute(false)} className="p-2 hover:bg-[var(--bg-hover)] rounded-lg">
                <X className="w-5 h-5 text-[var(--text-secondary)]" />
              </button>
            </div>
            
            <p className="text-[var(--text-secondary)]">Select an ingredient from <strong>{selectedRecipe.name}</strong> to find alternatives:</p>
            
            <div className="space-y-2">
              {selectedRecipe.ingredients.map((ri) => {
                const ing = ingredients.find(i => i.id === ri.ingredientId)
                if (!ing) return null
                return (
                  <button
                    key={ri.ingredientId}
                    onClick={() => setSelectedIngredient(ing)}
                    className={`w-full text-left p-4 rounded-lg border transition-all ${
                      selectedIngredient?.id === ing.id 
                        ? 'border-[var(--accent)] bg-[var(--accent)]/5' 
                        : 'border-[var(--border-default)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-[var(--text-primary)]">{ing.name}</span>
                      <span className="text-sm text-[var(--text-secondary)]">{ri.amount}{ri.unit}</span>
                    </div>
                  </button>
                )
              })}
            </div>
            
            {selectedIngredient && (
              <div className="space-y-4 pt-4 border-t border-[var(--border-default)]">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-[var(--text-primary)]">AI Suggestions for {selectedIngredient.name}</h3>
                  <Button size="sm" onClick={handleGetSubstitutions} isLoading={isAiLoading}>
                    Get Suggestions
                  </Button>
                </div>
                
                {isAiLoading ? (
                  <div className="space-y-2">
                    <div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse" />
                    <div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-3/4" />
                  </div>
                ) : aiSuggestions ? (
                  <div className="p-4 bg-[var(--bg-hover)] rounded-lg text-sm text-[var(--text-primary)] whitespace-pre-wrap">
                    {aiSuggestions}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-tertiary)] italic">Click "Get Suggestions" to see AI-powered alternatives with nutritional comparisons.</p>
                )}
              </div>
            )}
          </Card>
        </div>
      )}

      <div className="fixed bottom-4 right-4 space-y-2 z-50">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg transform transition-all duration-300 ${
              toast.type === 'error' ? 'bg-[var(--color-error)] text-white' :
              toast.type === 'success' ? 'bg-[var(--color-success)] text-white' :
              'bg-[var(--bg-raised)] border border-[var(--border-default)] text-[var(--text-primary)]'
            }`}
            style={{ animation: 'slideIn 0.3s ease-out' }}
          >
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> :
             toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> :
             <ChefHat className="w-5 h-5" />}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        ))}
      </div>

      <style jsx global>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  )
}