'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ChevronDown, Copy, Download, Edit, MoreHorizontal, Plus, Settings, Trash2 } from 'lucide-react'

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-6xl space-y-12">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Design System</h1>
          <p className="text-sm text-muted">
            Minimalist components inspired by Vercel, Raycast, and Linear
          </p>
        </div>

        {/* Buttons Section */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-medium">Buttons</h2>
            <p className="text-sm text-muted">Clean, minimal button variants</p>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <Button variant="primary">Primary Action</Button>
            <Button variant="ghost">Ghost Button</Button>
            <Button variant="outline">Outline Button</Button>
            <Button variant="destructive">Delete</Button>
            <Button variant="primary" size="sm">Small</Button>
            <Button variant="primary" size="lg">Large</Button>
            <Button variant="ghost" size="icon">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </section>

        {/* Input Section */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-medium">Input Fields</h2>
            <p className="text-sm text-muted">Minimal input styles with subtle interactions</p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs text-muted">Default Input</label>
              <Input placeholder="Enter text..." />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted">Disabled Input</label>
              <Input placeholder="Disabled" disabled />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted">Email Input</label>
              <Input type="email" placeholder="email@example.com" />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted">Password Input</label>
              <Input type="password" placeholder="••••••••" />
            </div>
          </div>
        </section>

        {/* Cards Section */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-medium">Cards</h2>
            <p className="text-sm text-muted">Simple containers without unnecessary decoration</p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Basic Card</CardTitle>
                <CardDescription>A simple card with header</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted">
                  This is the card content area where you can place any content.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Metric Card</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <p className="text-2xl font-semibold">2,420</p>
                  <p className="text-xs text-muted">+12% from last month</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border-hover">
              <CardHeader>
                <CardTitle>Interactive Card</CardTitle>
                <CardDescription>Hover to see the effect</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="ghost" size="sm" className="w-full">
                  View Details
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Dropdown Section */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-medium">Dropdown Menus</h2>
            <p className="text-sm text-muted">Clean dropdown patterns for actions and navigation</p>
          </div>
          
          <div className="flex gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Options
                  <ChevronDown className="ml-2 h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem>
                  <Edit className="mr-2 h-3.5 w-3.5" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Copy className="mr-2 h-3.5 w-3.5" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Download className="mr-2 h-3.5 w-3.5" />
                  Export
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-accent-red">
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>View</DropdownMenuItem>
                <DropdownMenuItem>Share</DropdownMenuItem>
                <DropdownMenuItem>Settings</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </section>

        {/* Typography Section */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-medium">Typography</h2>
            <p className="text-sm text-muted">Constrained scale from 11px to 20px</p>
          </div>
          
          <div className="space-y-3">
            <p className="text-[20px] font-semibold">2xl - Large headings (20px)</p>
            <p className="text-[18px] font-semibold">xl - Medium headings (18px)</p>
            <p className="text-[16px] font-semibold">lg - Small headings (16px)</p>
            <p className="text-[15px] font-medium">md - Emphasized body (15px)</p>
            <p className="text-[14px]">base - Body text (14px)</p>
            <p className="text-[13px]">sm - Secondary content (13px)</p>
            <p className="text-[12px] text-muted">xs - Helper text (12px)</p>
            <p className="text-[11px] text-muted">2xs - Metadata (11px)</p>
          </div>
        </section>

        {/* Color Palette Section */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-medium">Color Palette</h2>
            <p className="text-sm text-muted">Monochrome with minimal accent colors</p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <div className="h-20 rounded-md bg-background border border-border" />
              <p className="text-xs">Background</p>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-md bg-foreground" />
              <p className="text-xs">Foreground</p>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-md bg-surface border border-border" />
              <p className="text-xs">Surface</p>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-md bg-muted" />
              <p className="text-xs">Muted</p>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-md bg-accent-blue" />
              <p className="text-xs">Accent Blue</p>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-md bg-accent-green" />
              <p className="text-xs">Accent Green</p>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-md bg-accent-red" />
              <p className="text-xs">Accent Red</p>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-md bg-accent-amber" />
              <p className="text-xs">Accent Amber</p>
            </div>
          </div>
        </section>

        {/* Spacing Section */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-medium">Spacing System</h2>
            <p className="text-sm text-muted">4px base unit for consistent spacing</p>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted w-16">4px</span>
              <div className="h-4 w-1 bg-foreground" />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted w-16">8px</span>
              <div className="h-4 w-2 bg-foreground" />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted w-16">12px</span>
              <div className="h-4 w-3 bg-foreground" />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted w-16">16px</span>
              <div className="h-4 w-4 bg-foreground" />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted w-16">24px</span>
              <div className="h-4 w-6 bg-foreground" />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted w-16">32px</span>
              <div className="h-4 w-8 bg-foreground" />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}