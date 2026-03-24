import { Button } from "@storyhero/ui";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-4">
        <p className="text-sm font-medium uppercase tracking-wide text-neutral-500">Personalized books</p>
        <h1 className="text-4xl font-semibold tracking-tight text-neutral-900 md:text-5xl">
          Your child, the hero of the story.
        </h1>
        <p className="max-w-xl text-lg text-neutral-600">
          Choose a story template, upload a photo, and we craft a premium illustrated book starring your child — with
          mock providers for local development.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button className="bg-neutral-900 text-white hover:bg-neutral-800">Browse stories</Button>
        <Button className="border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50">
          How it works
        </Button>
      </div>
    </main>
  );
}
