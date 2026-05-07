import { motion } from 'framer-motion'

export default function LoadingScreen() {
  return (
    <motion.div
      className="w-full h-full flex flex-col items-center justify-center bg-xiaomi-darker"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="text-6xl mb-8"
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        ⚡
      </motion.div>
      <h2 className="font-display text-2xl text-xiaomi-orange mb-4">正在加载小米宇宙...</h2>
      <div className="w-64 h-1 bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-xiaomi-orange rounded-full"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 2, ease: 'easeInOut' }}
        />
      </div>
    </motion.div>
  )
}
