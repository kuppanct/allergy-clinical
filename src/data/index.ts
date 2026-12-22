import modulesData from './modules.json'
import type { ClassData, CourseModule } from '../types/course'

export const MODULES: CourseModule[] = modulesData as CourseModule[]

const classModules = import.meta.glob<{ default: ClassData }>('./classes/class-*.json', {
  eager: true,
})

export const CLASSES: ClassData[] = Object.values(classModules)
  .map((mod) => mod.default)
  .sort((a, b) => a.number - b.number)

export function getModuleById(moduleId: string): CourseModule | undefined {
  return MODULES.find((m) => m.id === moduleId)
}

export function getClassById(classId: string): ClassData | undefined {
  return CLASSES.find((c) => c.id === classId) ?? CLASSES[0]
}
