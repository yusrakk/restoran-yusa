const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  // Get existing users and menus
  const users = await prisma.user.findMany()
  const menus = await prisma.menu.findMany()
  
  if (users.length === 0 || menus.length === 0) {
    console.log('Please seed users and menus first')
    return
  }

  const waiters = users.filter(u => u.role === 'WAITER')
  const cashiers = users.filter(u => u.role === 'KASIR')
  
  if (waiters.length === 0 || cashiers.length === 0) {
    console.log('No waiters or cashiers found')
    return
  }

  // Create orders for the current month with some variation
  const today = new Date()
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const currentDay = today.getDate()

  for (let day = 1; day <= currentDay; day++) {
    const orderDate = new Date(today.getFullYear(), today.getMonth(), day)
    
    // Create 3-8 orders per day randomly
    const ordersPerDay = Math.floor(Math.random() * 6) + 3
    
    for (let i = 0; i < ordersPerDay; i++) {
      const waiter = waiters[Math.floor(Math.random() * waiters.length)]
      const cashier = cashiers[Math.floor(Math.random() * cashiers.length)]
      
      // Create order
      const order = await prisma.order.create({
        data: {
          waiterId: waiter.id,
          tableNumber: Math.floor(Math.random() * 20) + 1,
          status: 'DONE',
          createdAt: new Date(orderDate.getTime() + Math.random() * 24 * 60 * 60 * 1000)
        }
      })

      // Add 1-4 menu items to order
      const itemsCount = Math.floor(Math.random() * 4) + 1
      let totalPrice = 0
      
      for (let j = 0; j < itemsCount; j++) {
        const menu = menus[Math.floor(Math.random() * menus.length)]
        const quantity = Math.floor(Math.random() * 3) + 1
        
        await prisma.orderItem.create({
          data: {
            orderId: order.id,
            menuId: menu.id,
            quantity: quantity,
            status: 'DONE'
          }
        })
        
        totalPrice += menu.price * quantity
      }

      // Create payment
      await prisma.payment.create({
        data: {
          orderId: order.id,
          cashierId: cashier.id,
          totalPrice: totalPrice,
          paidAt: new Date(order.createdAt.getTime() + Math.random() * 60 * 60 * 1000) // paid within 1 hour
        }
      })
    }
  }

  // Create some orders for previous months this year
  for (let month = 0; month < today.getMonth(); month++) {
    const daysInMonth = new Date(today.getFullYear(), month + 1, 0).getDate()
    const ordersPerMonth = Math.floor(Math.random() * 50) + 30 // 30-80 orders per month
    
    for (let i = 0; i < ordersPerMonth; i++) {
      const day = Math.floor(Math.random() * daysInMonth) + 1
      const orderDate = new Date(today.getFullYear(), month, day)
      
      const waiter = waiters[Math.floor(Math.random() * waiters.length)]
      const cashier = cashiers[Math.floor(Math.random() * cashiers.length)]
      
      const order = await prisma.order.create({
        data: {
          waiterId: waiter.id,
          tableNumber: Math.floor(Math.random() * 20) + 1,
          status: 'DONE',
          createdAt: new Date(orderDate.getTime() + Math.random() * 24 * 60 * 60 * 1000)
        }
      })

      const itemsCount = Math.floor(Math.random() * 4) + 1
      let totalPrice = 0
      
      for (let j = 0; j < itemsCount; j++) {
        const menu = menus[Math.floor(Math.random() * menus.length)]
        const quantity = Math.floor(Math.random() * 3) + 1
        
        await prisma.orderItem.create({
          data: {
            orderId: order.id,
            menuId: menu.id,
            quantity: quantity,
            status: 'DONE'
          }
        })
        
        totalPrice += menu.price * quantity
      }

      await prisma.payment.create({
        data: {
          orderId: order.id,
          cashierId: cashier.id,
          totalPrice: totalPrice,
          paidAt: new Date(order.createdAt.getTime() + Math.random() * 60 * 60 * 1000)
        }
      })
    }
  }

  console.log('Orders and payments seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
