export default function SectionLabel({ index, children }: { index: string; children: string }) {
  return <p className="label"><span>{index}</span><i />{children}</p>
}
