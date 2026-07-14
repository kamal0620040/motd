import { Skeleton } from './ui/skeleton';

const Loading = () => {
	return (
		<section className="mx-auto max-w-7xl p-10">
			<div className="flex items-start justify-between gap-4">
				<div>
					<Skeleton className="mt-4 h-8 w-32 bg-gray-200" />
					<Skeleton className="mb-7 mt-4 h-4 w-48 bg-gray-200" />
				</div>
			</div>
      <div className="mb-5 flex flex-col gap-2.5 sm:flex-row">
        <Skeleton className="h-10 w-full max-w-92.5 bg-gray-200" />
        <Skeleton className="h-10 w-full max-w-92.5 bg-gray-200" />
      </div>
      <Skeleton className="h-96 w-full bg-gray-200" />
    </section>
  );
}

export default Loading;