import { Switch, type SwitchProps } from 'react-native'
import { cores } from '@/theme/tokens'

// Switch nativo com as cores da marca
export function Interruptor(props: Omit<SwitchProps, 'trackColor' | 'thumbColor'>) {
  return (
    <Switch
      trackColor={{ false: cores.borda, true: cores.verde }}
      thumbColor={cores.superficie}
      ios_backgroundColor={cores.borda}
      {...props}
    />
  )
}
