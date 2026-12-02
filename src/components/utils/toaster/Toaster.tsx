import { ToastContainer, cssTransition, type ToastContainerProps } from 'react-toastify'

export const smoothToastTransition = cssTransition({
	enter: 'toaster-enter',
	exit: 'toaster-exit',
	collapseDuration: 220,
})

export default function Toaster(props: ToastContainerProps) {
	return (
		<ToastContainer
			position="bottom-right"
			autoClose={3000}
			theme="colored"
			transition={smoothToastTransition}
			newestOnTop
			closeOnClick
			pauseOnHover
			{...props}
		/>
	)
}
