import { useState, useCallback, useRef, type ChangeEvent, type FormEvent } from 'react'

type Errors<T> = Partial<Record<keyof T, string>>

interface UseFormOptions<T> {
  initialValues: T
  onSubmit: (values: T) => void | Promise<void>
  validate?: (values: T) => Errors<T>
}

/** Focuses the first control, in reading order, that has an error. */
function focusFirstInvalid(form: HTMLFormElement | null, errors: object) {
  if (!form) return
  const invalid = Array.from(form.elements).find(el => (el.getAttribute('name') ?? '') in errors)
  if (invalid instanceof HTMLElement) invalid.focus()
}

/**
 * Form state and validation. Client errors follow the values as the person types;
 * errors sent by the server stay until that field is edited. Show an error only
 * when the field is `touched`.
 */
export function useForm<T extends Record<string, unknown>>({ initialValues, onSubmit, validate }: UseFormOptions<T>) {
  const [values, setValues] = useState<T>(initialValues)
  const [serverErrors, setServer] = useState<Errors<T>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const formRef = useRef<HTMLFormElement | null>(null)

  const errors: Errors<T> = { ...validate?.(values), ...serverErrors }

  const handleChange = useCallback((e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const next = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    setValues(prev => ({ ...prev, [name]: next }))
    setServer(prev => (name in prev ? { ...prev, [name]: undefined } : prev))
  }, [])

  const handleBlur = useCallback((e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name } = e.target
    setTouched(prev => ({ ...prev, [name]: true }))
  }, [])

  /** Puts the server's complaints next to their fields. Returns whether any belonged to this form. */
  const setServerErrors = useCallback(
    (incoming: Errors<T>) => {
      const known = Object.fromEntries(Object.entries(incoming).filter(([key]) => key in initialValues)) as Errors<T>
      setServer(known)
      setTouched(prev => ({ ...prev, ...Object.fromEntries(Object.keys(known).map(key => [key, true])) }))
      focusFirstInvalid(formRef.current, known)
      return Object.keys(known).length > 0
    },
    [initialValues]
  )

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    formRef.current = e.currentTarget
    setTouched(Object.fromEntries(Object.keys(values).map(key => [key, true])) as Partial<Record<keyof T, boolean>>)
    setServer({})

    const invalid = validate?.(values) ?? {}
    if (Object.keys(invalid).length > 0) {
      focusFirstInvalid(e.currentTarget, invalid)
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(values)
    } finally {
      setIsSubmitting(false)
    }
  }

  return { values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit, setServerErrors }
}
