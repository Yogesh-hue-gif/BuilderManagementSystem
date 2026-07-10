import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [builderProfile, setBuilderProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    const handleSession = async (currentSession) => {
      if (currentSession?.user) {
        try {
          const { data, error } = await supabase
            .from('builders')
            .select('*')
            .eq('id', currentSession.user.id)
            .maybeSingle()

          if (active) {
            if (error) {
              console.error('Error fetching builder profile:', error.message)
            }
            setBuilderProfile(data || null)
            setSession(currentSession)
            setUser(currentSession.user)
          }
        } catch (err) {
          console.error('Exception fetching profile:', err)
          if (active) {
            setBuilderProfile(null)
            setSession(currentSession)
            setUser(currentSession.user)
          }
        }
      } else {
        if (active) {
          setBuilderProfile(null)
          setSession(null)
          setUser(null)
        }
      }
      if (active) {
        setLoading(false)
      }
    }

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      handleSession(currentSession)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      handleSession(nextSession)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const registerBuilder = async (companyName, phone) => {
    if (!user) throw new Error('No authenticated user found')

    const newProfile = {
      id: user.id,
      company_name: companyName,
      phone_number: phone || null,
    }

    const { data, error } = await supabase
      .from('builders')
      .insert([newProfile])
      .select()
      .single()

    if (error) {
      throw error
    }

    setBuilderProfile(data)
    return data
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setBuilderProfile(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        builderProfile,
        loading,
        registerBuilder,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

