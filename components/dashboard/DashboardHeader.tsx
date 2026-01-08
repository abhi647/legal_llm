'use client'

import * as React from "react"
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
    DropdownMenuGroup
} from '@/components/ui/dropdown-menu'
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import {
    Calendar as CalendarIcon,
    Download,
    RefreshCw,
    Filter,
    ChevronDown,
    FileText,
    FileSpreadsheet,
    FileDown,
    User,
    Settings,
    LogOut,
    Menu
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { format } from "date-fns"

interface DashboardHeaderProps {
    dateRange: string
    activeFilter: string
    filters: { label: string; value: string; count: number }[]
    onFilterChange: (value: string) => void
    onRefresh: () => void
    isRefreshing?: boolean
}

export function DashboardHeader({
    dateRange,
    activeFilter,
    filters,
    onFilterChange,
    onRefresh,
    isRefreshing
}: DashboardHeaderProps) {
    const [date, setDate] = React.useState<Date | undefined>(new Date())

    return (
        <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
            <div className="container mx-auto px-4 lg:px-6">
                <div className="flex h-16 items-center justify-between gap-4">

                    {/* Left: Branding & Breadcrumbs (Minimal) */}
                    <div className="flex items-center gap-4 min-w-0">
                        {/* Mobile Menu */}
                        <div className="lg:hidden">
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button variant="ghost" size="icon" className="-ml-2">
                                        <Menu className="h-5 w-5" />
                                        <span className="sr-only">Toggle menu</span>
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left">
                                    <SheetHeader>
                                        <SheetTitle>Filters</SheetTitle>
                                    </SheetHeader>
                                    <div className="grid gap-2 py-4">
                                        {filters.map((filter) => (
                                            <Button
                                                key={filter.value}
                                                variant={activeFilter === filter.value ? "secondary" : "ghost"}
                                                className="justify-start"
                                                onClick={() => onFilterChange(filter.value)}
                                            >
                                                {filter.label}
                                                <Badge variant="outline" className="ml-auto">
                                                    {filter.count}
                                                </Badge>
                                            </Button>
                                        ))}
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>

                        <div className="flex items-center gap-2 text-sm font-medium">
                            <span className="hidden sm:inline-block">Legal Workspace</span>
                            <span className="text-muted-foreground hidden sm:inline-block">/</span>
                            <span className="text-muted-foreground">Dashboard</span>
                        </div>
                    </div>

                    {/* Center: Filter Tabs (The Core Interaction) */}
                    <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2">
                        <Tabs value={activeFilter} onValueChange={onFilterChange}>
                            <TabsList className="bg-transparent p-0 gap-6 h-auto">
                                {filters.map((filter) => (
                                    <TabsTrigger
                                        key={filter.value}
                                        value={filter.value}
                                        className="h-auto p-0 pb-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-normal text-muted-foreground data-[state=active]:text-foreground transition-all flex items-center gap-2"
                                    >
                                        <span>{filter.label}</span>
                                        <span className={cn(
                                            "flex items-center justify-center h-5 px-1.5 rounded-full text-[10px]",
                                            activeFilter === filter.value
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-muted text-muted-foreground"
                                        )}>
                                            {filter.count}
                                        </span>
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>
                    </div>

                    {/* Right: Actions (Actions Icons Only) */}
                    <div className="flex items-center gap-2">
                        <div className="hidden md:flex items-center">
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className={cn(
                                            "h-9 justify-start text-left font-normal px-2",
                                            !date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        <span className="hidden xl:inline-block">
                                            {date ? format(date, "MMM d") : <span>Pick date</span>}
                                        </span>
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="end">
                                    <Calendar
                                        mode="single"
                                        selected={date}
                                        onSelect={setDate}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        <Separator orientation="vertical" className="h-6 mx-1" />

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <Download className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuItem>Export PDF</DropdownMenuItem>
                                <DropdownMenuItem>Export Excel</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={onRefresh}
                            disabled={isRefreshing}
                        >
                            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
                        </Button>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="relative h-8 w-8 rounded-full ml-1">
                                    <Avatar className="h-8 w-8 border border-border">
                                        <AvatarImage src="/avatars/01.png" alt="@user" />
                                        <AvatarFallback>JD</AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end" forceMount>
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">John Doe</p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            john.doe@example.com
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>Log out</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>
        </header>
    )
}
