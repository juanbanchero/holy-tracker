'use client'

import { useState } from 'react'
import { useCreateHabit } from '@/lib/hooks/use-habits'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export function HabitForm({ onSuccess }: { onSuccess?: () => void }) {
  const [name, setName] = useState('')
  const [type, setType] = useState<'binary' | 'numeric'>('binary')
  const [unit, setUnit] = useState('')
  const [goal, setGoal] = useState('')
  
  const createHabit = useCreateHabit()
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name.trim()) {
      toast.error('Por favor, ingresá un nombre para el hábito')
      return
    }
    
    try {
      await createHabit.mutateAsync({
        name: name.trim(),
        type,
        unit: type === 'numeric' ? unit : null,
        goal: type === 'numeric' && goal ? goal : null,
        frequencyType: 'daily',
        frequencyTarget: 1,
      })
      
      toast.success(`¡Hábito "${name}" creado exitosamente!`)
      setName('')
      setUnit('')
      setGoal('')
      onSuccess?.()
    } catch (error) {
      toast.error('Error al crear el hábito. Por favor, intentá de nuevo.')
      console.error('Failed to create habit:', error)
    }
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Crear Nuevo Hábito</CardTitle>
        <CardDescription>
          Agregá un nuevo hábito para seguir tu progreso
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Nombre del Hábito</Label>
            <Input
              id="name"
              placeholder="ej: Ejercicio matutino"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="type">Tipo</Label>
            <select
              id="type"
              className="w-full rounded-md border px-3 py-2"
              value={type}
              onChange={(e) => setType(e.target.value as 'binary' | 'numeric')}
            >
              <option value="binary">Sí/No</option>
              <option value="numeric">Numérico</option>
            </select>
          </div>
          
          {type === 'numeric' && (
            <>
              <div>
                <Label htmlFor="unit">Unidad (opcional)</Label>
                <Input
                  id="unit"
                  placeholder="ej: minutos, páginas, vasos"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="goal">Meta Diaria (opcional)</Label>
                <Input
                  id="goal"
                  type="number"
                  placeholder="ej: 30"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                />
              </div>
            </>
          )}
          
          <Button
            type="submit"
            disabled={createHabit.isPending || !name.trim()}
            className="w-full"
          >
            {createHabit.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Crear Hábito
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}