import { cite } from '@/content/sources'
import { need, source, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'cloud-review',
  objective: 'Write nine checks that find nine careless settings in the description of an invented cloud account, and none in the repaired one.',
  prerequisites: [need('Security in the cloud', '/learn/cloud-security'), need('Cloud networks', '/learn/cloud-networks'), need('Table: common mistakes in the cloud', '/security/tables#cloud-mistakes'), need('Lab: repair a cloud configuration', '/lab/defence/cloud-settings')],
  setup: ['Python 3, and nothing else. No cloud account is needed.', 'An empty folder with `make_account.py`, `review.py` and `test_review.py`.', 'Half an hour to read the account before you write a check.'],
  safety: 'Everything is a file. If you later read a real account, take one that you are responsible for, with an access that can only read. The description of an account is a map for intruders, so do not leave it lying about.',
  requirements: ['Each check is a small function with a severity and a repair.', 'Findings are sentences that name the thing and the danger.', 'What is public on purpose, such as pictures of the shop, is left alone.', 'The program ends with an error code as long as something is found.'],
  architecture: {
    label: 'The account is a file. Nine checks read it, and none of them can change it.',
    nodes: { acc: ['found.json', 0, 0, 'machines'], rep: ['repaired.json', 0, 1, 'machines'], checks: ['Nine checks', 1, 0, 'code'], sort: ['Sorted by severity', 2, 0, 'logic'], test: ['test_review.py', 1, 1, 'code'], you: ['You repair', 2, 1, 'connection'] },
    links: ['acc>checks', 'rep>test', 'test>checks', 'checks>sort', 'sort>you'],
  },
  steps: [
    { title: 'Invent an account', text: 'A small web shop: three accounts, two roles, three stores, three firewall rules, a database and a program. Read the first half, and mark what worries you before you go on. The second half repairs it.', code: source('make_account.py', `"""Writes two descriptions of an invented cloud account: as it was found, and repaired."""
import copy
import json

found = {
    "today": "2026-03-02",
    "people": [
        {"name": "owner", "root": True, "second_factor": False, "used_days_ago": 2, "keys": [], "roles": []},
        {"name": "anna", "second_factor": True, "used_days_ago": 1, "keys": [], "roles": ["reader"]},
        {"name": "old-website", "second_factor": False, "machine": True, "used_days_ago": 290, "keys": [{"id": "key-1", "age_days": 610}], "roles": ["shop-program"]},
    ],
    "roles": {
        "reader": [{"allow": ["storage:read", "logs:read"], "on": ["shop-pictures", "logs"]}],
        "shop-program": [{"allow": ["*"], "on": ["*"]}],
    },
    "storage": [
        {"name": "shop-pictures", "public": True, "holds": "public", "encrypted": True, "versions": False},
        {"name": "customer-orders", "public": True, "holds": "personal", "encrypted": True, "versions": True},
        {"name": "backups", "public": False, "holds": "personal", "encrypted": True, "versions": False},
    ],
    "firewall": [
        {"name": "web", "from": "0.0.0.0/0", "port": 443},
        {"name": "for a moment", "from": "0.0.0.0/0", "port": 22},
        {"name": "database", "from": "10.0.1.0/24", "port": 5432},
    ],
    "databases": [{"name": "orders", "public_address": False, "encrypted": False, "backup_days": 14}],
    "programs": [{"name": "shop", "settings": {"DB_HOST": "orders.internal", "DB_PASSWORD": "<password>"}}],
    "logging": {"who_did_what": False, "kept_days": 90},
}
repaired = copy.deepcopy(found)
repaired["people"][0]["second_factor"] = True
del repaired["people"][2]
repaired["roles"]["shop-program"] = [{"allow": ["storage:read"], "on": ["shop-pictures"]}, {"allow": ["storage:write"], "on": ["customer-orders"]}]
repaired["storage"][1]["public"] = False
repaired["storage"][2]["versions"] = True
repaired["firewall"][1]["from"] = "10.0.9.0/28"
repaired["databases"][0]["encrypted"] = True
repaired["programs"][0]["settings"]["DB_PASSWORD"] = "secret:orders/password"
repaired["logging"]["who_did_what"] = True
for name, account in (("found", found), ("repaired", repaired)):
    with open(f"{name}.json", "w", encoding="utf-8", newline="\\n") as f:
        json.dump(account, f, indent=2)
print("found.json and repaired.json written")`, [
      ['"name": "owner", "root": True', 'The account with which everything began. It can do everything, also delete the backups.'],
      ['"name": "for a moment"', 'Every rule with this name is older than a year.'],
      ['"DB_PASSWORD": "<password>"', 'Whoever may look at the settings of the program can read it.'],
      ['"secret:orders/password"', 'A reference in place of the secret. The program fetches it when it starts, with its own role.'],
    ]) },
    { title: 'Write the checks', text: 'Each has the same form: what to look at, what is wrong, what helps. The line above the function registers it, so that no check can be forgotten.', code: source('review.py', `"""Reads the description of a cloud account and lists careless settings. python review.py found.json"""
import json
import re
import sys
from ipaddress import ip_network

CHECKS = []


def check(severity, repair):
    """Registers a check. Each one yields what it found, in words."""
    def add(function):
        CHECKS.append((severity, function, repair))
        return function
    return add


@check("critical", "switch on a second factor, and use this account only for emergencies")
def root_without_second_factor(a):
    for p in a["people"]:
        if p.get("root") and not p["second_factor"]:
            yield f"{p['name']} may do everything, and a password is enough"


@check("critical", "close the store, and share single files for a limited time if necessary")
def personal_data_in_public(a):
    for s in a["storage"]:
        if s["public"] and s["holds"] != "public":
            yield f"store {s['name']} holds {s['holds']} data, and everybody can read it"


@check("high", "name the actions and the things that are really needed")
def role_with_everything(a):
    for name, rules in a["roles"].items():
        for rule in rules:
            if "*" in rule["allow"] and "*" in rule["on"]:
                yield f"role {name} may do everything to everything"


@check("high", "allow it from the office or through a VPN only")
def management_open_to_all(a):
    for r in a["firewall"]:
        if r["port"] in (22, 3389, 3306, 5432) and ip_network(r["from"]).prefixlen == 0:
            yield "rule '" + r["name"] + f"' opens port {r['port']} to the whole internet"


@check("high", "move it to the secret store, and change it, because it has been read")
def secret_in_settings(a):
    for p in a["programs"]:
        for key, value in p["settings"].items():
            if re.search(r"password|secret|token|key$", key, re.I) and not value.startswith("secret:"):
                yield f"program {p['name']} has {key} in its settings"


@check("high", "switch the record on, and keep it in a separate account")
def no_record(a):
    if not a["logging"]["who_did_what"]:
        yield "nobody records who changed what"


@check("medium", "remove it. If nothing breaks for a month, nobody needed it")
def forgotten_account(a):
    for p in a["people"]:
        old = [k["id"] for k in p["keys"] if k["age_days"] > 365]
        if p["used_days_ago"] > 90:
            yield f"{p['name']} was last used {p['used_days_ago']} days ago" + (f", and its key {old[0]} is older than a year" if old else "")


@check("medium", "keep older versions, so that a mistake or an extortionist cannot erase the last copy")
def backup_can_be_overwritten(a):
    for s in a["storage"]:
        if s["name"].startswith("backup") and not s["versions"]:
            yield f"store {s['name']} keeps no older versions"


@check("medium", "switch on encryption. For most services this needs a copy")
def database_in_the_clear(a):
    for d in a["databases"]:
        if not d["encrypted"]:
            yield f"database {d['name']} lies unencrypted on its disk"


def review(account):
    order = ["critical", "high", "medium"]
    found = [(severity, text, repair) for severity, function, repair in CHECKS for text in function(account)]
    return sorted(found, key=lambda x: order.index(x[0]))


if __name__ == "__main__":
    findings = review(json.load(open(sys.argv[1], encoding="utf-8")))
    for number, (severity, text, repair) in enumerate(findings, 1):
        print(f"{number}. {severity.upper():9}{text}\\n   {'':9}-> {repair}")
    print(f"{len(CHECKS)} checks, {len(findings)} findings")
    sys.exit(bool(findings))`, [
      ['def check(severity, repair)', 'A decorator: it takes the function below it and puts it on the list.'],
      ['if s["public"] and s["holds"] != "public"', 'Public is not wrong. Public with personal data is. The program can only know this because somebody wrote down what each store holds.'],
      ['if "*" in rule["allow"] and "*" in rule["on"]', 'Everything on everything. One stolen key of this program would be a key to the account.'],
      ['ip_network(r["from"]).prefixlen == 0', '0.0.0.0/0 is the whole internet.'],
      ['not value.startswith("secret:")', 'Only the reference is allowed to stand here.'],
      ['order.index(x[0])', 'The most severe first. Findings of the same severity stay in the order of the checks.'],
    ]) },
    { title: 'Review the account', text: 'Run `python make_account.py`, then the review of both files.', output: `1. CRITICAL owner may do everything, and a password is enough
            -> switch on a second factor, and use this account only for emergencies
2. CRITICAL store customer-orders holds personal data, and everybody can read it
            -> close the store, and share single files for a limited time if necessary
3. HIGH     role shop-program may do everything to everything
            -> name the actions and the things that are really needed
4. HIGH     rule 'for a moment' opens port 22 to the whole internet
            -> allow it from the office or through a VPN only
5. HIGH     program shop has DB_PASSWORD in its settings
            -> move it to the secret store, and change it, because it has been read
6. HIGH     nobody records who changed what
            -> switch the record on, and keep it in a separate account
7. MEDIUM   old-website was last used 290 days ago, and its key key-1 is older than a year
            -> remove it. If nothing breaks for a month, nobody needed it
8. MEDIUM   store backups keeps no older versions
            -> keep older versions, so that a mistake or an extortionist cannot erase the last copy
9. MEDIUM   database orders lies unencrypted on its disk
            -> switch on encryption. For most services this needs a copy
9 checks, 9 findings
9 checks, 0 findings` },
    { title: 'Follow one path', text: 'Take the findings together. The shop program has a hole. Its role may do everything, so the intruder reads all orders, switches off nothing because nothing is recorded, and deletes the backups, of which there are no older versions. No single finding is the disaster. The chain is. Ask which repair breaks the chain earliest. It is the role.' },
    { title: 'Prove both directions', text: 'Each check must fire exactly once on the account as found, and be silent on the repaired one. The last two assertions guard the shop pictures and the web server against overzealous checks.', code: source('test_review.py', `"""Each check must fire on the account as found, stay quiet on the repaired one, and leave public pictures alone."""
import json

from review import CHECKS, review

found, repaired = (json.load(open(n + ".json", encoding="utf-8")) for n in ("found", "repaired"))
for _, function, _ in CHECKS:
    assert len(list(function(found))) == 1, function.__name__
    assert not list(function(repaired)), function.__name__
assert not any("shop-pictures" in text for _, text, _ in review(found))
assert not any("web" in text and "443" in text for _, text, _ in review(found))
print(len(CHECKS), "checks fire once each, and stay quiet after the repair")`), output: `9 checks fire once each, and stay quiet after the repair` },
    { title: 'Repair in the right order', text: 'First the two critical ones, today. Then switch on the record of changes, so that you see what the other repairs do. The role comes next, and it needs care: allow what the program really used in the last weeks, and watch for refusals. The password is moved and changed, because it has to count as known.' },
  ],
  explanation: [
    'A cloud account is a long list of settings, and most break-ins there need no clever attack. Something was open. That is why a program that reads settings finds so much.',
    'The provider guards the building and the machines. Who may do what, what is public and whether anyone writes a record is up to the customer. All nine checks lie on this side of the line.',
    'Rules need knowledge that is not in the settings. Whether a store may be public depends on what it holds. In real accounts, this is written down as a label on each thing. Without labels, checks can only ask.',
  ],
  tests: [test('Review found.json', '9 checks, 9 findings, and the program ends with 1.'), test('Review repaired.json', '9 checks, 0 findings, and the program ends with 0.'), test('Open port 443 to everyone', 'No finding. A shop has to be reachable.'), test('Set the web rule to port 3389', 'A finding: remote control of Windows for the whole internet.')],
  result: 'Nine checks that you understand, and a report in which each line says what is wrong, why it matters and what to do.',
  real: ['Tools such as Prowler and ScoutSuite have hundreds of checks, and read real accounts through the interfaces of the providers.', 'It is better to check the description before anything is built. Checkov does that for infrastructure code.', 'The big providers now close new stores to the public by default. Old ones, and exceptions, remain.', 'The names and the form of this account are invented. Every provider describes the same ideas in its own words.'],
  checked: 'Written and run with Python 3.12 on Windows. The outputs are copied. No cloud account was read or created.',
  improvements: ['Add a tenth check: a database with a public address.', 'Accept exceptions with a reason and an end date, and complain when the date has passed.', 'Compare today with yesterday, and report only what changed.', 'Read the first real account with an existing tool, and look for your nine checks in its list.'],
  report: ['Which account, when, with which rights, on whose order', 'The findings by severity, each with repair and responsible person', 'The chain that would do the most harm, and the repair that breaks it', 'What is public on purpose', 'The result after the repair', 'What the checks do not see'],
  references: [cite('awsShared', 'Which duties stay with the customer.'), cite('awsIam', 'Few rights, short-lived access and a second factor.'), cite('awsS3Block', 'Closing stores to the public.'), cite('prowler', 'A tool with hundreds of such checks.')],
} satisfies SecurityProject
