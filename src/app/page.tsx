'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { 
  Send, 
  Clock, 
  MapPin, 
  ChefHat,
  Calendar,
  ShoppingCart,
  X,
  Check,
  Loader2,
  Utensils,
  Leaf,
  AlertCircle,
  MessageCircle
} from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface MenuItem {
  nombre: string
  precio: number
  ingredientes: string
  alergenos: string
}

interface CartItem extends MenuItem {
  quantity: number
}

// WhatsApp del restaurante
const RESTAURANT_WHATSAPP = '+34626063608'

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '¡Hola! 👋 Bienvenido a **HOSTAL TOGA**. Soy tu asistente virtual y estoy aquí para ayudarte.\n\n🍽️ Puedo ayudarte con:\n• Ver nuestro menú completo\n• Hacer una reserva\n• Realizar un pedido para recoger\n• Consultar horarios y ubicación\n\n¿En qué puedo ayudarte hoy?',
      timestamp: new Date()
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [view, setView] = useState<'chat' | 'menu' | 'reservation' | 'order'>('chat')
  const [isOpen, setIsOpen] = useState(true)
  const [menuData, setMenuData] = useState<Record<string, MenuItem[]>>({})
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [cart, setCart] = useState<CartItem[]>([])
  
  // Form states
  const [reservationForm, setReservationForm] = useState({
    name: '',
    phone: '',
    date: '',
    time: '',
    people: '2',
    notes: ''
  })
  const [orderForm, setOrderForm] = useState({
    name: '',
    phone: '',
    pickupTime: '',
    notes: ''
  })

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    fetchMenu()
  }, [])

  const fetchMenu = async () => {
    try {
      const res = await fetch('/api/menu')
      const data = await res.json()
      if (data.success) {
        setMenuData(data.menu)
      }
    } catch (error) {
      console.error('Error fetching menu:', error)
    }
  }

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const conversationHistory = messages.map(m => ({
        role: m.role,
        content: m.content
      }))

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: inputMessage,
          conversationHistory
        })
      })

      const data = await res.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])

      if (data.responseType === 'reservation_request') {
        setTimeout(() => setView('reservation'), 500)
      } else if (data.responseType === 'order_request') {
        setTimeout(() => setView('order'), 500)
      }

    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Lo siento, ha ocurrido un error. Por favor, contáctanos por WhatsApp al +34 626 063 608.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const submitReservation = async () => {
    if (!reservationForm.name || !reservationForm.phone || !reservationForm.date || !reservationForm.time) {
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reservationForm)
      })
      const data = await res.json()

      if (data.success) {
        const confirmationMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: `✅ **¡Reserva confirmada!**\n\n📅 ${reservationForm.date} a las ${reservationForm.time}\n👥 ${reservationForm.people} persona(s)\n\nTe esperamos en HOSTAL TOGA. Si necesitas modificar tu reserva, escríbenos por WhatsApp al +34 626 063 608.`,
          timestamp: new Date()
        }
        setMessages(prev => [...prev, confirmationMessage])
        setView('chat')
        setReservationForm({ name: '', phone: '', date: '', time: '', people: '2', notes: '' })
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.nombre === item.nombre)
      if (existing) {
        return prev.map(i => 
          i.nombre === item.nombre 
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      }
      return [...prev, { ...item, quantity: 1 }]
    })
  }

  const removeFromCart = (nombre: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.nombre === nombre)
      if (existing && existing.quantity > 1) {
        return prev.map(i => 
          i.nombre === nombre 
            ? { ...i, quantity: i.quantity - 1 }
            : i
        )
      }
      return prev.filter(i => i.nombre !== nombre)
    })
  }

  const cartTotal = cart.reduce((sum, item) => sum + (item.precio * item.quantity), 0)

  const submitOrder = async () => {
    if (!orderForm.name || !orderForm.phone || !orderForm.pickupTime || cart.length === 0) {
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...orderForm,
          items: cart,
          total: cartTotal
        })
      })
      const data = await res.json()

      if (data.success) {
        const itemsList = cart.map(i => `${i.nombre} x${i.quantity}`).join(', ')
        const confirmationMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: `✅ **¡Pedido registrado!**\n\n🛒 ${itemsList}\n💰 Total: ${cartTotal.toFixed(2)}€\n⏰ Recogida: ${orderForm.pickupTime}\n\nTu pedido estará listo a la hora indicada. Puedes recogerlo en HOSTAL TOGA, Calle Mártires, 6, Toga.\n\n¿Necesitas algo más?`,
          timestamp: new Date()
        }
        setMessages(prev => [...prev, confirmationMessage])
        setView('chat')
        setCart([])
        setOrderForm({ name: '', phone: '', pickupTime: '', notes: '' })
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const openWhatsApp = (message?: string) => {
    const phone = RESTAURANT_WHATSAPP.replace(/\+/g, '')
    const encodedMessage = message ? encodeURIComponent(message) : ''
    window.open(`https://wa.me/${phone}${encodedMessage ? `?text=${encodedMessage}` : ''}`, '_blank')
  }

  const categories = Object.keys(menuData)

  const renderChat = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-700 to-orange-600 text-white p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <ChefHat className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-bold text-xl">HOSTAL TOGA</h1>
              <div className="flex items-center gap-2 text-sm text-amber-100">
                <span className={`w-2 h-2 rounded-full ${isOpen ? 'bg-green-400' : 'bg-red-400'}`}></span>
                {isOpen ? 'Abierto ahora' : 'Cerrado'}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setView('menu')}
              className="text-white hover:bg-white/20"
            >
              <Utensils className="w-4 h-4 mr-1" /> Menú
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-amber-50 p-3 border-b">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              setInputMessage('¿Cuál es el horario?')
              setTimeout(() => sendMessage(), 100)
            }}
            className="whitespace-nowrap text-xs bg-white"
          >
            <Clock className="w-3 h-3 mr-1" /> Horario
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setView('reservation')}
            className="whitespace-nowrap text-xs bg-white"
          >
            <Calendar className="w-3 h-3 mr-1" /> Reservar
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              setView('order')
              fetchMenu()
            }}
            className="whitespace-nowrap text-xs bg-white"
          >
            <ShoppingCart className="w-3 h-3 mr-1" /> Pedir
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              setInputMessage('¿Dónde estáis ubicados?')
              setTimeout(() => sendMessage(), 100)
            }}
            className="whitespace-nowrap text-xs bg-white"
          >
            <MapPin className="w-3 h-3 mr-1" /> Ubicación
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => openWhatsApp('Hola, me gustaría hacer una consulta')}
            className="whitespace-nowrap text-xs bg-green-50 text-green-700 border-green-200"
          >
            <MessageCircle className="w-3 h-3 mr-1" /> WhatsApp
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4 bg-gradient-to-b from-amber-50/50 to-orange-50/50">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                  message.role === 'user'
                    ? 'bg-amber-600 text-white rounded-br-md'
                    : 'bg-white border border-amber-100 rounded-bl-md'
                }`}
              >
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content.split('\n').map((line, i) => {
                    const parts = line.split(/\*\*([^*]+)\*\*/g)
                    return (
                      <span key={i}>
                        {parts.map((part, j) => 
                          j % 2 === 1 
                            ? <strong key={j}>{part}</strong> 
                            : part
                        )}
                        {i < message.content.split('\n').length - 1 && <br />}
                      </span>
                    )
                  })}
                </div>
                <div className={`text-xs mt-1 ${message.role === 'user' ? 'text-amber-200' : 'text-gray-400'}`}>
                  {message.timestamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm border border-amber-100">
                <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-3 bg-white border-t shadow-lg">
        <div className="flex gap-2">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Escribe tu mensaje..."
            className="flex-1 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
            disabled={isLoading}
          />
          <Button 
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isLoading}
            className="bg-amber-600 hover:bg-amber-700 text-white px-4"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )

  const renderMenu = () => (
    <div className="flex flex-col h-full bg-amber-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-700 to-orange-600 text-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setView('chat')}
              className="text-white hover:bg-white/20"
            >
              <X className="w-4 h-4" />
            </Button>
            <h1 className="font-bold text-lg">Nuestro Menú</h1>
          </div>
          {cart.length > 0 && (
            <Badge className="bg-white text-amber-700 font-bold">
              {cart.length} items
            </Badge>
          )}
        </div>
      </div>

      {/* Categories */}
      <div className="bg-white border-b p-2 overflow-x-auto">
        <div className="flex gap-2">
          <Button
            variant={selectedCategory === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory('all')}
            className={selectedCategory === 'all' ? 'bg-amber-600 hover:bg-amber-700' : ''}
          >
            Todos
          </Button>
          {categories.map(cat => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
              className={selectedCategory === cat ? 'bg-amber-600 hover:bg-amber-700' : 'whitespace-nowrap'}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Menu Items */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {(selectedCategory === 'all' ? categories : [selectedCategory]).map(category => (
            <div key={category}>
              {selectedCategory === 'all' && (
                <h2 className="font-bold text-amber-800 mb-2 flex items-center gap-2">
                  <Utensils className="w-4 h-4" /> {category}
                </h2>
              )}
              <div className="space-y-2">
                {menuData[category]?.map((item, idx) => (
                  <Card key={idx} className="overflow-hidden border-amber-100 hover:shadow-md transition-shadow">
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <h3 className="font-semibold text-gray-800">{item.nombre}</h3>
                            <span className="font-bold text-amber-700">
                              {item.precio > 0 ? `${item.precio.toFixed(2)}€` : 'Consultar'}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.ingredientes}</p>
                          <div className="flex items-center gap-1 mt-2 flex-wrap">
                            {item.alergenos !== 'Ninguno' && item.alergenos.split(', ').map((a, i) => (
                              <Badge key={i} variant="outline" className="text-xs bg-red-50 text-red-600 border-red-200">
                                <AlertCircle className="w-3 h-3 mr-1" />{a}
                              </Badge>
                            ))}
                            {item.alergenos === 'Ninguno' && (
                              <Badge variant="outline" className="text-xs bg-green-50 text-green-600 border-green-200">
                                <Leaf className="w-3 h-3 mr-1" />Sin alérgenos
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Cart Button */}
      {cart.length > 0 && (
        <div className="p-3 bg-white border-t">
          <Button 
            onClick={() => setView('order')}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg"
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            Ver carrito ({cart.length}) - {cartTotal.toFixed(2)}€
          </Button>
        </div>
      )}

      {/* Back Button */}
      {cart.length === 0 && (
        <div className="p-3 bg-white border-t">
          <Button 
            onClick={() => setView('chat')}
            variant="outline"
            className="w-full border-amber-300 text-amber-700"
          >
            Volver al chat
          </Button>
        </div>
      )}
    </div>
  )

  const renderReservation = () => (
    <div className="flex flex-col h-full bg-amber-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-700 to-orange-600 text-white p-4">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setView('chat')}
            className="text-white hover:bg-white/20"
          >
            <X className="w-4 h-4" />
          </Button>
          <h1 className="font-bold text-lg">Hacer una Reserva</h1>
        </div>
      </div>

      {/* Form */}
      <ScrollArea className="flex-1 p-4">
        <Card className="border-amber-200 shadow-lg">
          <CardHeader className="bg-amber-100/50">
            <CardTitle className="text-amber-800 flex items-center gap-2">
              <Calendar className="w-5 h-5" /> Datos de la reserva
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Nombre *</label>
              <Input
                value={reservationForm.name}
                onChange={(e) => setReservationForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Tu nombre"
                className="mt-1 border-amber-200 focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">WhatsApp / Teléfono *</label>
              <Input
                value={reservationForm.phone}
                onChange={(e) => setReservationForm(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="Tu número de WhatsApp"
                type="tel"
                className="mt-1 border-amber-200 focus:border-amber-400"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Fecha *</label>
                <Input
                  value={reservationForm.date}
                  onChange={(e) => setReservationForm(prev => ({ ...prev, date: e.target.value }))}
                  type="date"
                  className="mt-1 border-amber-200 focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Hora *</label>
                <Input
                  value={reservationForm.time}
                  onChange={(e) => setReservationForm(prev => ({ ...prev, time: e.target.value }))}
                  type="time"
                  className="mt-1 border-amber-200 focus:border-amber-400"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Número de personas *</label>
              <Input
                value={reservationForm.people}
                onChange={(e) => setReservationForm(prev => ({ ...prev, people: e.target.value }))}
                type="number"
                min="1"
                max="20"
                className="mt-1 border-amber-200 focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Notas adicionales</label>
              <Input
                value={reservationForm.notes}
                onChange={(e) => setReservationForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Alergias, preferencias, ocasiones especiales..."
                className="mt-1 border-amber-200 focus:border-amber-400"
              />
            </div>
          </CardContent>
        </Card>

        <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
          <p className="text-sm text-green-800">
            <strong>💬 Contacto por WhatsApp:</strong> Si prefieres, puedes escribirnos directamente a{' '}
            <button 
              onClick={() => openWhatsApp('Hola, me gustaría hacer una reserva')}
              className="underline font-bold text-green-700 hover:text-green-900"
            >
              +34 626 063 608
            </button>
          </p>
        </div>
      </ScrollArea>

      {/* Submit */}
      <div className="p-3 bg-white border-t">
        <Button 
          onClick={submitReservation}
          disabled={!reservationForm.name || !reservationForm.phone || !reservationForm.date || !reservationForm.time || isLoading}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
          ) : (
            <Check className="w-5 h-5 mr-2" />
          )}
          Confirmar reserva
        </Button>
      </div>
    </div>
  )

  const renderOrder = () => (
    <div className="flex flex-col h-full bg-amber-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-700 to-emerald-600 text-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setView('chat')}
              className="text-white hover:bg-white/20"
            >
              <X className="w-4 h-4" />
            </Button>
            <h1 className="font-bold text-lg">Pedido para Recoger</h1>
          </div>
          {cart.length > 0 && (
            <Badge className="bg-white text-green-700 font-bold text-lg">
              {cartTotal.toFixed(2)}€
            </Badge>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        {/* Menu Selection */}
        <div className="p-4">
          <h2 className="font-bold text-gray-800 mb-3">Selecciona productos:</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map(cat => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(cat)}
                className={selectedCategory === cat ? 'bg-green-600 hover:bg-green-700' : 'whitespace-nowrap'}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        <div className="px-4 space-y-2">
          {menuData[selectedCategory]?.map((item, idx) => {
            const inCart = cart.find(i => i.nombre === item.nombre)
            return (
              <Card key={idx} className="overflow-hidden border-green-100">
                <CardContent className="p-3">
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800">{item.nombre}</h3>
                      <p className="text-sm text-green-700 font-bold">
                        {item.precio > 0 ? `${item.precio.toFixed(2)}€` : 'Consultar'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {inCart && (
                        <Badge className="bg-green-100 text-green-800">{inCart.quantity}</Badge>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => addToCart(item)}
                        className="border-green-300 text-green-700 hover:bg-green-50"
                      >
                        +
                      </Button>
                      {inCart && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeFromCart(item.nombre)}
                          className="border-red-300 text-red-700 hover:bg-red-50"
                        >
                          -
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Cart Summary */}
        {cart.length > 0 && (
          <div className="p-4 mt-4">
            <Card className="border-green-200 bg-green-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-green-800 text-sm">Tu pedido:</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm py-1 border-b border-green-100 last:border-0">
                    <span>{item.nombre} x{item.quantity}</span>
                    <span className="font-medium">{(item.precio * item.quantity).toFixed(2)}€</span>
                  </div>
                ))}
                <Separator className="my-2" />
                <div className="flex justify-between font-bold text-green-800">
                  <span>Total:</span>
                  <span>{cartTotal.toFixed(2)}€</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Customer Info */}
        {cart.length > 0 && (
          <div className="p-4">
            <Card className="border-green-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-green-800 text-sm">Tus datos:</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <Input
                  value={orderForm.name}
                  onChange={(e) => setOrderForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Nombre *"
                  className="border-green-200 focus:border-green-400"
                />
                <Input
                  value={orderForm.phone}
                  onChange={(e) => setOrderForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="WhatsApp / Teléfono *"
                  type="tel"
                  className="border-green-200 focus:border-green-400"
                />
                <Input
                  value={orderForm.pickupTime}
                  onChange={(e) => setOrderForm(prev => ({ ...prev, pickupTime: e.target.value }))}
                  type="time"
                  className="border-green-200 focus:border-green-400"
                />
                <p className="text-xs text-gray-500">Hora de recogida deseada *</p>
                <Input
                  value={orderForm.notes}
                  onChange={(e) => setOrderForm(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Notas (sin cebolla, poco hecha...)"
                  className="border-green-200 focus:border-green-400"
                />
              </CardContent>
            </Card>
          </div>
        )}
      </ScrollArea>

      {/* Submit */}
      <div className="p-3 bg-white border-t">
        <Button 
          onClick={submitOrder}
          disabled={!orderForm.name || !orderForm.phone || !orderForm.pickupTime || cart.length === 0 || isLoading}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
          ) : (
            <ShoppingCart className="w-5 h-5 mr-2" />
          )}
          Confirmar pedido - {cartTotal.toFixed(2)}€
        </Button>
      </div>
    </div>
  )

  return (
    <div className="h-screen flex flex-col max-w-md mx-auto bg-white shadow-xl">
      {view === 'chat' && renderChat()}
      {view === 'menu' && renderMenu()}
      {view === 'reservation' && renderReservation()}
      {view === 'order' && renderOrder()}
    </div>
  )
}
