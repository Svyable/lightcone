import Lean

open Lean

namespace DeclarationEvidence

def j (tag : String) (fields : Array Json := #[]) : Json :=
  .arr (#[toJson tag] ++ fields)

def nameKey : Name → Json
  | .anonymous => j "anonymous"
  | .str p s => j "str" #[nameKey p, toJson s]
  | .num p n => j "num" #[nameKey p, toJson n]

def levelKey (params : List Name) : Level → Json
  | .zero => j "zero"
  | .succ l => j "succ" #[levelKey params l]
  | .max a b => j "max" #[levelKey params a, levelKey params b]
  | .imax a b => j "imax" #[levelKey params a, levelKey params b]
  | .param n => j "param" #[toJson (params.idxOf n)]
  | .mvar n => j "mvar" #[nameKey n.name]

def binderKey : BinderInfo → String
  | .default => "explicit"
  | .implicit => "implicit"
  | .strictImplicit => "strictImplicit"
  | .instImplicit => "instance"

-- Binder names and elaborator metadata do not change the key; de Bruijn indices do.
-- This is structural equality, not definitional equality or implication.
def exprKey (params : List Name) : Expr → Json
  | .bvar n => j "bvar" #[toJson n]
  | .fvar n => j "fvar" #[nameKey n.name]
  | .mvar n => j "mvar" #[nameKey n.name]
  | .sort l => j "sort" #[levelKey params l]
  | .const n ls => j "const" #[nameKey n, toJson (ls.map (levelKey params))]
  | .app f a => j "app" #[exprKey params f, exprKey params a]
  | .lam _ t b bi => j "lam" #[toJson (binderKey bi), exprKey params t, exprKey params b]
  | .forallE _ t b bi => j "forall" #[toJson (binderKey bi), exprKey params t, exprKey params b]
  | .letE _ t v b nd => j "let" #[exprKey params t, exprKey params v, exprKey params b, toJson nd]
  | .lit (.natVal n) => j "nat" #[toJson n]
  | .lit (.strVal s) => j "string" #[toJson s]
  | .lit (.byteArrayVal b) => j "bytes" #[toJson (b.data.map UInt8.toNat)]
  | .mdata _ e => exprKey params e
  | .proj n i e => j "proj" #[nameKey n, toJson i, exprKey params e]

def origin (env : Environment) (n : Name) : Option String :=
  (env.getModuleIdxFor? n).map fun i => (env.header.moduleNames[i.toNat]!).toString

def constants (e : Expr) : Array Name := e.getUsedConstants.qsort Name.lt

def references (env : Environment) (e : Expr) : Json :=
  toJson ((constants e).map fun n =>
    Json.mkObj [("name", toJson n.toString), ("module", toJson (origin env n))])

def names (ns : Array Name) : Json := toJson (ns.map Name.toString)

def capture (env : Environment) (name : Name) : IO Json := do
  let some info := env.checked.get.find? name
    | return Json.mkObj [("name", toJson name.toString), ("status", toJson "not_loaded")]
  let ax ← (collectAxiomsCore name : CoreM CollectedAxioms).toIO'
    { fileName := "<declaration-evidence>", fileMap := default } { env := env }
  let val := info.value? true
  return Json.mkObj [
    ("name", toJson name.toString), ("status", toJson "loaded"),
    ("module", toJson (origin env name)),
    ("typeKey", j "type-v1" #[toJson info.levelParams.length, exprKey info.levelParams info.type]),
    ("typeConstants", references env info.type),
    ("bodyConstants", (val.map (references env)).getD Json.null),
    ("axioms", names ax.axioms), ("unresolved", names ax.unresolved),
    ("axiomCoverage", toJson "native-unresolved-list")]

-- Reverse edges are actual direct constant references, limited to the caller module.
-- Missing bodies are reported rather than silently interpreted as no callers.
def callers (env : Environment) (mod : String) (targets : Array Name) : Json := Id.run do
  let mut edges : Array Json := #[]
  let mut noBody : Array Name := #[]
  let decls := env.constants.toList.toArray.qsort (fun a b => Name.lt a.1 b.1)
  for (n, info) in decls do
    if origin env n == some mod then
      let ty := constants info.type
      let val := info.value? true
      if val.isNone then noBody := noBody.push n
      for target in targets do
        if ty.contains target then
          edges := edges.push (Json.mkObj [("caller", toJson n.toString),
            ("target", toJson target.toString), ("kind", toJson "type")])
        if (val.map fun v => (constants v).contains target).getD false then
          edges := edges.push (Json.mkObj [("caller", toJson n.toString),
            ("target", toJson target.toString), ("kind", toJson "body")])
  return Json.mkObj [("module", toJson mod), ("edges", toJson edges), ("noBody", names noBody)]

end DeclarationEvidence

def main (args : List String) : IO Unit := do
  let revision :: toolchain :: mod :: rest := args
    | throw (IO.userError "usage: Capture.lean REVISION TOOLCHAIN MODULE DECL [DECL ...]")
  if rest.isEmpty then throw (IO.userError "at least one declaration is required")
  initSearchPath (← findSysroot)
  let env ← importModules #[{ module := mod.toName }] {} (level := .private)
  let targets := rest.toArray.map String.toName |>.qsort Name.lt
  let declarations ← targets.mapM (DeclarationEvidence.capture env)
  IO.println (Json.mkObj [
    ("schema", toJson "declaration-evidence/v1"), ("revision", toJson revision),
    ("toolchain", toJson toolchain), ("module", toJson mod),
    ("declarations", toJson declarations),
    ("callers", DeclarationEvidence.callers env mod targets)]).compress
