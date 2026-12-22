import { animationDefinitions } from "@/lib/animation/definitions"
import type { AnimationCategory } from "@/lib/animation/types"

export const repositoryUrl = "https://github.com/codeweb-dev/textmotion"
export const creatorUrl = "https://www.madebyallen.fun/"

export const animationPath = (id: string) => `/animations/${id}/`
export const categoryFragment = (category: AnimationCategory) =>
  `#${category.toLowerCase().replaceAll(" ", "-")}`

export const animationCategories = Array.from(
  new Set(animationDefinitions.map(({ category }) => category)),
)
