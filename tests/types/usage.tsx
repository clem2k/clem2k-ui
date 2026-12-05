import { Button, Menu, Dialog, Toolbar } from "../../src/clem2k";
const a = <Button variant="primary" onClick={() => {}}>x</Button>;
const b = <Menu items={[{ label: "a" }, "-"]} trigger={a} />;
const c = <Dialog title="t" trigger={a} actions={(close) => <Button onClick={close}>ok</Button>}>x</Dialog>;
const d = <Toolbar><Toolbar.Separator /></Toolbar>;
